import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll } from "vitest";

const tempDir = mkdtempSync(path.join(tmpdir(), "nms-backend-test-"));

process.env.NODE_ENV = "test";
process.env.DATABASE_PATH = path.join(tempDir, "test.sqlite");
process.env.CORS_ORIGIN = "http://localhost:5173";
process.env.SESSION_HOURS = "8";

afterAll(async () => {
  try {
    const { default: sequelize } = await import("../config/database");
    await sequelize.close();
  } catch {
    // Database was never initialized by this test file.
  }
  rmSync(tempDir, { recursive: true, force: true });
});
