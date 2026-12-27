import { spawn, spawnSync } from "node:child_process";
import { rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const frontendDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const rootDir = path.resolve(frontendDir, "..");
const backendDir = path.join(rootDir, "backend");
const backendPort = 5055;
const frontendPort = 4173;
const baseUrl = `http://127.0.0.1:${frontendPort}`;
const apiUrl = `http://127.0.0.1:${backendPort}/api`;
const databasePath = path.join(
  os.tmpdir(),
  "note-management-system-lighthouse.sqlite",
);

const adminEnv = {
  NODE_ENV: "test",
  PORT: String(backendPort),
  DATABASE_PATH: databasePath,
  CORS_ORIGIN: baseUrl,
  SESSION_HOURS: "8",
  ADMIN_USER: "admin",
  ADMIN_PASSWORD: "admin123",
  ADMIN_NAME: "Administrador",
};

const children = [];

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const startProcess = (name, command, args, options) => {
  const child = spawn(command, args, {
    ...options,
    detached: true,
    stdio: ["ignore", "pipe", "pipe"],
  });
  const logs = [];
  child.stdout.on("data", (chunk) => logs.push(chunk.toString()));
  child.stderr.on("data", (chunk) => logs.push(chunk.toString()));
  children.push({ name, child, logs });
  return child;
};

const stopChildren = async () => {
  await Promise.all(
    children.map(async ({ child }) => {
      if (child.exitCode !== null) return;
      try {
        process.kill(-child.pid, "SIGTERM");
      } catch {
        child.kill("SIGTERM");
      }
      await new Promise((resolve) => {
        const timeout = setTimeout(() => {
          try {
            process.kill(-child.pid, "SIGKILL");
          } catch {
            child.kill("SIGKILL");
          }
          resolve();
        }, 3000);
        child.once("exit", () => {
          clearTimeout(timeout);
          resolve();
        });
      });
    }),
  );
};

const removeDatabase = async () => {
  await Promise.all(
    [databasePath, `${databasePath}-shm`, `${databasePath}-wal`].map((file) =>
      rm(file, { force: true }),
    ),
  );
};

const printLogs = () => {
  for (const { name, logs } of children) {
    if (logs.length === 0) continue;
    console.error(`\n--- ${name} output ---\n${logs.join("").trim()}`);
  }
};

const waitForHttp = async (url, label, timeoutMs = 45_000) => {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    const failedChild = children.find(
      ({ child }) => child.exitCode !== null && child.exitCode !== 0,
    );
    if (failedChild) {
      throw new Error(`${failedChild.name} exited before ${label} was ready`);
    }
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Server still starting.
    }
    await delay(250);
  }
  throw new Error(`Timed out waiting for ${label} at ${url}`);
};

const runOrExit = (command, args, options) => {
  const result = spawnSync(command, args, { ...options, stdio: "inherit" });
  if (result.status !== 0) {
    throw new Error(
      `${command} ${args.join(" ")} exited with ${result.status}`,
    );
  }
};

let exitCode = 0;

try {
  console.log("Building frontend with same-origin /api base URL...");
  runOrExit("pnpm", ["exec", "vite", "build"], {
    cwd: frontendDir,
    env: { ...process.env, VITE_API_URL: "/api", VITE_SITE_URL: "" },
  });

  await removeDatabase();
  console.log("Seeding temporary SQLite database...");
  runOrExit("pnpm", ["exec", "tsx", "src/scripts/seed.ts", "--force"], {
    cwd: backendDir,
    env: { ...process.env, ...adminEnv },
  });

  startProcess("backend", "pnpm", ["exec", "tsx", "src/server.ts"], {
    cwd: backendDir,
    env: { ...process.env, ...adminEnv },
  });
  startProcess(
    "frontend",
    "pnpm",
    [
      "exec",
      "vite",
      "preview",
      "--host",
      "127.0.0.1",
      "--port",
      String(frontendPort),
      "--strictPort",
    ],
    {
      cwd: frontendDir,
      env: {
        ...process.env,
        VITE_PROXY_TARGET: `http://127.0.0.1:${backendPort}`,
        VITE_API_URL: "/api",
      },
    },
  );

  await waitForHttp(apiUrl + "/health", "backend health check");
  await waitForHttp(`${baseUrl}/api/health`, "Vite preview API proxy");
  await waitForHttp(baseUrl, "Vite preview server");

  const chromePath = process.env.CHROME_PATH || chromium.executablePath();
  console.log(`Running Lighthouse CI with Chromium at ${chromePath}...`);
  const lighthouse = spawnSync(
    "pnpm",
    ["exec", "lhci", "autorun", "--config=./lighthouserc.cjs"],
    {
      cwd: frontendDir,
      env: {
        ...process.env,
        ...adminEnv,
        CHROME_PATH: chromePath,
        LIGHTHOUSE_API_URL: apiUrl,
        LIGHTHOUSE_BASE_URL: baseUrl,
      },
      stdio: "inherit",
    },
  );
  exitCode = lighthouse.status ?? 1;
  if (exitCode !== 0) {
    throw new Error(`Lighthouse CI exited with code ${exitCode}`);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  printLogs();
  exitCode = 1;
} finally {
  await stopChildren();
  await removeDatabase();
}

process.exit(exitCode);
