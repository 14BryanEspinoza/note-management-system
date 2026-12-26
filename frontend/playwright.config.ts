import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "@playwright/test";

const frontendDir = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.resolve(frontendDir, "../backend");

const backendPort = 5055;
const frontendPort = 4173;
const backendOrigin = `http://127.0.0.1:${backendPort}`;
const frontendOrigin = `http://127.0.0.1:${frontendPort}`;
const e2eDatabasePath = path.join(
  os.tmpdir(),
  "note-management-system-e2e.sqlite",
);

const e2eEnv: Record<string, string> = {
  NODE_ENV: "test",
  PORT: String(backendPort),
  DATABASE_PATH: e2eDatabasePath,
  CORS_ORIGIN: frontendOrigin,
  SESSION_HOURS: "8",
  ADMIN_USER: "admin",
  ADMIN_PASSWORD: "admin123",
  ADMIN_NAME: "Administrador",
};

export default defineConfig({
  testDir: "./e2e",
  outputDir: "./test-results",
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }],
  ],
  use: {
    baseURL: frontendOrigin,
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  webServer: [
    {
      command:
        'sh -c \'rm -f "$DATABASE_PATH" "$DATABASE_PATH-shm" "$DATABASE_PATH-wal" && pnpm exec tsx src/scripts/seed.ts --force && exec pnpm exec tsx src/server.ts\'',
      cwd: backendDir,
      env: e2eEnv,
      url: `${backendOrigin}/api/health`,
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: `pnpm exec vite --host 127.0.0.1 --port ${frontendPort} --strictPort`,
      cwd: frontendDir,
      env: { VITE_API_URL: `${backendOrigin}/api` },
      url: frontendOrigin,
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
