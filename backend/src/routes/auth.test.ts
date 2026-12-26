import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import app from "../app";
import Sesion from "../models/Sesion";
import {
  createTestUser,
  loginAs,
  resetDatabase,
  setupDatabase,
  TEST_USER,
} from "../test/helpers";

describe("Auth endpoints", () => {
  beforeAll(async () => {
    await setupDatabase();
  });

  beforeEach(async () => {
    await resetDatabase();
    await createTestUser();
  });

  afterAll(async () => {
    // Handled by the shared setup file.
  });

  it("logs in with valid credentials and returns a secure session token", async () => {
    const response = await request(app).post("/api/auth/login").send({
      usuario: TEST_USER.usuario,
      password: TEST_USER.password,
    });

    expect(response.status).toBe(200);
    expect(response.body.token).toMatch(/^[a-f0-9]{64}$/);
    expect(response.body.usuario).toMatchObject({
      nombre: TEST_USER.nombre,
      usuario: TEST_USER.usuario,
    });
    expect(response.body.usuario).not.toHaveProperty("passwordHash");
    expect(response.body.usuario).not.toHaveProperty("salt");

    const stored = await Sesion.findOne({
      where: { token: response.body.token },
    });
    expect(stored).not.toBeNull();
    expect(new Date(stored!.expiraAt).getTime()).toBeGreaterThan(Date.now());
  });

  it("rejects missing fields and unknown fields", async () => {
    const missing = await request(app).post("/api/auth/login").send({});
    expect(missing.status).toBe(400);
    expect(missing.body.error).toBeTruthy();

    const unknown = await request(app).post("/api/auth/login").send({
      usuario: "admin",
      password: "admin123",
      extra: true,
    });
    expect(unknown.status).toBe(400);
    expect(unknown.body.error).toBe(
      "La solicitud contiene campos no permitidos",
    );
  });

  it("rejects unknown users and wrong passwords with the same message", async () => {
    const unknown = await request(app).post("/api/auth/login").send({
      usuario: "desconocido",
      password: "whatever",
    });
    expect(unknown.status).toBe(401);
    expect(unknown.body).toEqual({ error: "Credenciales incorrectas" });

    const wrong = await request(app).post("/api/auth/login").send({
      usuario: TEST_USER.usuario,
      password: "incorrecta",
    });
    expect(wrong.status).toBe(401);
    expect(wrong.body).toEqual({ error: "Credenciales incorrectas" });
  });

  it("returns the current session for valid tokens", async () => {
    const token = await loginAs(app);

    const response = await request(app)
      .get("/api/auth/sesion")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.usuario).toMatchObject({
      nombre: TEST_USER.nombre,
      usuario: TEST_USER.usuario,
    });
    expect(response.body.usuario).not.toHaveProperty("passwordHash");
    expect(new Date(response.body.sesion.expiraAt).getTime()).toBeGreaterThan(
      Date.now(),
    );
  });

  it("rejects missing, malformed and unknown tokens", async () => {
    const missing = await request(app).get("/api/auth/sesion");
    expect(missing.status).toBe(401);

    const malformed = await request(app)
      .get("/api/auth/sesion")
      .set("Authorization", "Token abc");
    expect(malformed.status).toBe(401);

    const invalid = await request(app)
      .get("/api/auth/sesion")
      .set("Authorization", "Bearer 0000000000000000");
    expect(invalid.status).toBe(401);
    expect(invalid.body).toEqual({ error: "Sesión inválida" });
  });

  it("rejects expired sessions and removes them", async () => {
    const token = await loginAs(app);
    await Sesion.update(
      { expiraAt: new Date(Date.now() - 60_000) },
      { where: { token } },
    );

    const response = await request(app)
      .get("/api/auth/sesion")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Sesión expirada" });
    expect(await Sesion.findOne({ where: { token } })).toBeNull();
  });

  it("logs out and invalidates the session token", async () => {
    const token = await loginAs(app);

    const logout = await request(app)
      .post("/api/auth/logout")
      .set("Authorization", `Bearer ${token}`);

    expect(logout.status).toBe(200);
    expect(logout.body).toEqual({ message: "Sesión cerrada correctamente" });

    const afterLogout = await request(app)
      .get("/api/auth/sesion")
      .set("Authorization", `Bearer ${token}`);
    expect(afterLogout.status).toBe(401);
    expect(afterLogout.body).toEqual({ error: "Sesión inválida" });

    const noAuth = await request(app).post("/api/auth/logout");
    expect(noAuth.status).toBe(401);
  });
});
