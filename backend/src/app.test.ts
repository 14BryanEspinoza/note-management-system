import request from "supertest";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import app from "./app";
import sequelize from "./config/database";
import { resetDatabase, setupDatabase } from "./test/helpers";

describe("App general behavior", () => {
  beforeAll(async () => {
    await setupDatabase();
  });

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    // The setup file closes the database connection.
  });

  it("responds to the health check with database status", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok", database: "ok" });
    expect(response.headers["x-powered-by"]).toBeUndefined();
    expect(response.headers["x-content-type-options"]).toBe("nosniff");
    expect(response.headers["content-security-policy"]).toBeTruthy();
  });

  it("returns JSON 404 for unknown API routes", async () => {
    const response = await request(app).get("/api/no-existe");

    expect(response.status).toBe(404);
    expect(response.headers["content-type"]).toMatch(/application\/json/);
    expect(response.body).toEqual({ error: "Ruta no encontrada" });
  });

  it("only allows configured CORS origins", async () => {
    const allowed = await request(app)
      .get("/api/health")
      .set("Origin", "http://localhost:5173");
    expect(allowed.headers["access-control-allow-origin"]).toBe(
      "http://localhost:5173",
    );

    const disallowed = await request(app)
      .get("/api/health")
      .set("Origin", "http://malicious.test");
    expect(disallowed.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("handles malformed JSON with a 400 error without leaking internals", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send('{"usuario":');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "La solicitud no es válida" });
  });

  it("rejects bodies larger than the configured limit", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ usuario: "a".repeat(110_000), password: "x" });

    expect(response.status).toBe(413);
    expect(response.body).toEqual({
      error: "El cuerpo de la solicitud es demasiado grande",
    });
  });

  it("returns 503 when the database health check fails", async () => {
    const consoleSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    vi.spyOn(sequelize, "authenticate").mockRejectedValueOnce(
      new Error("database offline"),
    );

    const response = await request(app).get("/api/health");

    expect(response.status).toBe(503);
    expect(response.body).toEqual({
      status: "error",
      error: "Base de datos no disponible",
    });
    consoleSpy.mockRestore();
  });

  it("requires authentication on protected routes", async () => {
    for (const path of [
      "/api/estudiantes",
      "/api/notas",
      "/api/reportes/general",
      "/api/reportes/estadisticas",
      "/api/contactos",
    ]) {
      const response = await request(app).get(path);
      expect(response.status).toBe(401);
      expect(response.body.error).toBeTruthy();
    }
  });
});
