import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import app from "../app";
import {
  createTestUser,
  resetDatabase,
  setupDatabase,
  TEST_USER,
} from "../test/helpers";

describe("Login rate limiting", () => {
  beforeAll(async () => {
    await setupDatabase();
    await resetDatabase();
    await createTestUser();
  });

  afterAll(async () => {
    // Handled by the shared setup file.
  });

  it("blocks further login attempts after repeated failures", async () => {
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const response = await request(app).post("/api/auth/login").send({
        usuario: TEST_USER.usuario,
        password: "incorrecta",
      });
      expect(response.status).toBe(401);
    }

    const blocked = await request(app).post("/api/auth/login").send({
      usuario: TEST_USER.usuario,
      password: TEST_USER.password,
    });

    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({
      error:
        "Demasiados intentos de inicio de sesión. Intente nuevamente más tarde.",
    });
  });
});
