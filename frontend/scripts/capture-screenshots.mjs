import { spawn, spawnSync } from "node:child_process";
import { mkdir, rm, stat } from "node:fs/promises";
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
const outputDir = path.join(rootDir, "docs", "capturas");
const backendPort = 5055;
const frontendPort = 4176;
const baseUrl = `http://127.0.0.1:${frontendPort}`;
const apiUrl = `http://127.0.0.1:${backendPort}/api`;
const databasePath = path.join(
  os.tmpdir(),
  "note-management-system-screenshots.sqlite",
);

const backendEnv = {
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
let browser;

try {
  await mkdir(outputDir, { recursive: true });

  console.log("Building frontend for screenshots...");
  runOrExit("pnpm", ["exec", "vite", "build"], {
    cwd: frontendDir,
    env: { ...process.env, VITE_API_URL: "/api", VITE_SITE_URL: "" },
  });

  await removeDatabase();
  console.log("Seeding temporary SQLite database...");
  runOrExit("pnpm", ["exec", "tsx", "src/scripts/seed.ts", "--force"], {
    cwd: backendDir,
    env: { ...process.env, ...backendEnv },
  });

  startProcess("backend", "pnpm", ["exec", "tsx", "src/server.ts"], {
    cwd: backendDir,
    env: { ...process.env, ...backendEnv },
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

  browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    colorScheme: "light",
    locale: "es-NI",
    reducedMotion: "reduce",
  });
  const page = await context.newPage();

  const waitForReady = async () => {
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
  };

  const screenshot = async (name) => {
    await waitForReady();
    const fileName = name.replace(/\.png$/, ".jpg");
    const filePath = path.join(outputDir, fileName);
    await page.screenshot({
      path: filePath,
      type: "jpeg",
      quality: 85,
      animations: "disabled",
    });
    const { size } = await stat(filePath);
    console.log(`Captured ${fileName} (${Math.round(size / 1024)} kB)`);
  };

  await page.goto(`${baseUrl}/`);
  await page
    .getByRole("heading", {
      name: "Bienvenido a la UNM Ricardo Morales Avilés",
    })
    .waitFor();
  await screenshot("landing.png");

  await page.goto(`${baseUrl}/login`);
  await page.getByRole("heading", { name: "Iniciar sesión" }).waitFor();
  await screenshot("login.png");

  await page.getByLabel(/^Usuario/).fill("admin");
  await page.getByLabel(/^Contraseña/).fill("admin123");
  await page.getByRole("button", { name: "Ingresar" }).click();
  await page.waitForURL(/\/dashboard$/);
  await page.getByRole("heading", { name: "Panel de Control" }).waitFor();
  await page
    .locator(".dashboard-stat__value")
    .first()
    .filter({ hasNotText: "—" })
    .waitFor();
  await screenshot("dashboard.png");

  await page.goto(`${baseUrl}/estudiantes`);
  await page.getByRole("heading", { name: "Gestión de Estudiantes" }).waitFor();
  await page.getByRole("cell", { name: "001-250101-1001A" }).waitFor();
  await screenshot("estudiantes.png");

  await page.goto(`${baseUrl}/notas`);
  await page.getByRole("heading", { name: "Gestión de Notas" }).waitFor();
  await page.getByRole("cell", { name: "Bases de Datos" }).first().waitFor();
  await screenshot("notas.png");

  await page.goto(`${baseUrl}/reportes`);
  await page
    .getByRole("heading", { name: "Reportes y Estadísticas" })
    .waitFor();
  await page
    .getByRole("img", {
      name: "Gráfico de líneas con el promedio de calificaciones por estudiante",
    })
    .waitFor();
  await screenshot("reportes.png");

  await page.goto(`${baseUrl}/dashboard`);
  await page.getByRole("heading", { name: "Panel de Control" }).waitFor();
  await page.getByRole("button", { name: "Modo oscuro" }).click();
  await page.waitForFunction(
    () => document.documentElement.getAttribute("data-theme") === "dark",
  );
  await screenshot("dashboard-oscuro.png");

  await page.getByRole("button", { name: "Modo oscuro" }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${baseUrl}/dashboard`);
  await page.getByRole("heading", { name: "Panel de Control" }).waitFor();
  await screenshot("dashboard-movil.png");

  await context.close();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  printLogs();
  exitCode = 1;
} finally {
  if (browser) await browser.close();
  await stopChildren();
  await removeDatabase();
}

process.exit(exitCode);
