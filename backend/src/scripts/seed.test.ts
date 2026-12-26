import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const tsxBin = path.resolve(process.cwd(), "node_modules/.bin/tsx");
const seedScript = path.resolve(process.cwd(), "src/scripts/seed.ts");
const tempDir = mkdtempSync(path.join(tmpdir(), "nms-seed-test-"));

interface SeedResult {
  status: number | null;
  stdout: string;
  stderr: string;
}

const runSeed = (databasePath: string, extraEnv: Record<string, string>) => {
  const env: NodeJS.ProcessEnv = { ...process.env };
  delete env.ADMIN_NAME;
  delete env.ADMIN_USER;
  delete env.ADMIN_PASSWORD;
  delete env.SEED_ADMIN_NOMBRE;
  delete env.SEED_ADMIN_USUARIO;
  delete env.SEED_ADMIN_PASSWORD;
  Object.assign(env, { DATABASE_PATH: databasePath }, extraEnv);

  const result = spawnSync(
    tsxBin,
    [seedScript, ...(extraEnv.FORCE ? ["--force"] : [])],
    {
      cwd: process.cwd(),
      env,
      encoding: "utf8",
      timeout: 20_000,
    },
  );

  return {
    status: result.status,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
  } satisfies SeedResult;
};

describe("Seed script", () => {
  afterAll(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it("fails in production when admin credentials are missing", () => {
    const result = runSeed(path.join(tempDir, "prod.sqlite"), {
      NODE_ENV: "production",
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain(
      "En producción debe configurar ADMIN_USER y ADMIN_PASSWORD",
    );
  });

  it("is idempotent and loads deterministic demo data", () => {
    const databasePath = path.join(tempDir, "demo.sqlite");
    const env = {
      NODE_ENV: "test",
      ADMIN_USER: "tester",
      ADMIN_PASSWORD: "secret123",
    };

    const first = runSeed(databasePath, env);
    expect(first.status).toBe(0);
    expect(first.stdout).toContain("Estudiantes: 5 nuevos, 0 existentes");
    expect(first.stdout).toContain("Notas: 15 nuevas, 0 existentes");

    const second = runSeed(databasePath, env);
    expect(second.status).toBe(0);
    expect(second.stdout).toContain("Estudiantes: 0 nuevos, 5 existentes");
    expect(second.stdout).toContain("Notas: 0 nuevas, 15 existentes");
    expect(second.stdout).toContain("Administrador existente: tester");
  }, 30_000);
});
