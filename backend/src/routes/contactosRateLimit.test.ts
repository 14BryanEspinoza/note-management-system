import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import app from "../app";
import { resetDatabase, setupDatabase } from "../test/helpers";

describe("Contact rate limiting", () => {
  beforeAll(async () => {
    await setupDatabase();
    await resetDatabase();
  });

  afterAll(async () => {
    // Handled by the shared setup file.
  });

  it("blocks public contact submissions after the configured limit", async () => {
    const payload = {
      nombre: "Visitante",
      correo: "visitante@example.test",
      asunto: "Consulta",
      mensaje: "Mensaje de prueba",
    };

    for (let attempt = 0; attempt < 20; attempt += 1) {
      const response = await request(app).post("/api/contactos").send(payload);
      expect(response.status).toBe(201);
    }

    const blocked = await request(app).post("/api/contactos").send(payload);
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({
      error: "Demasiados mensajes enviados. Intente nuevamente más tarde.",
    });
  });
});
