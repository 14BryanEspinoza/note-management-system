import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import app from "../app";
import {
  createTestUser,
  loginAs,
  resetDatabase,
  setupDatabase,
} from "../test/helpers";

const validContact = {
  nombre: "Visitante",
  correo: "visitante@example.test",
  asunto: "Consulta",
  mensaje: "Hola, quisiera más información sobre el sistema.",
};

describe("Contactos endpoints", () => {
  let token: string;

  beforeAll(async () => {
    await setupDatabase();
  });

  beforeEach(async () => {
    await resetDatabase();
    await createTestUser();
    token = await loginAs(app);
  });

  afterAll(async () => {
    // Handled by the shared setup file.
  });

  it("accepts public contact messages without authentication", async () => {
    const response = await request(app)
      .post("/api/contactos")
      .send(validContact);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      message: "Mensaje de contacto registrado correctamente",
    });
  });

  it("validates public contact payloads", async () => {
    const invalidPayloads: Array<Record<string, unknown>> = [
      { ...validContact, nombre: "" },
      { ...validContact, correo: "invalido" },
      { ...validContact, asunto: "" },
      { ...validContact, mensaje: "" },
      { ...validContact, extra: "x" },
    ];

    for (const payload of invalidPayloads) {
      const response = await request(app).post("/api/contactos").send(payload);
      expect(response.status).toBe(400);
    }
  });

  it("requires authentication to list contact messages", async () => {
    const unauthorized = await request(app).get("/api/contactos");
    expect(unauthorized.status).toBe(401);

    await request(app).post("/api/contactos").send(validContact);

    const response = await request(app)
      .get("/api/contactos")
      .set("Authorization", `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0]).toMatchObject({
      ...validContact,
      id: expect.any(Number),
    });
  });

  it("requires authentication and validates ids when deleting", async () => {
    const unauthorized = await request(app).delete("/api/contactos/1");
    expect(unauthorized.status).toBe(401);

    const invalidId = await request(app)
      .delete("/api/contactos/abc")
      .set("Authorization", `Bearer ${token}`);
    expect(invalidId.status).toBe(400);

    const missing = await request(app)
      .delete("/api/contactos/999")
      .set("Authorization", `Bearer ${token}`);
    expect(missing.status).toBe(404);
    expect(missing.body).toEqual({
      error: "Mensaje de contacto no encontrado",
    });
  });

  it("deletes an existing contact message", async () => {
    await request(app).post("/api/contactos").send(validContact);
    const list = await request(app)
      .get("/api/contactos")
      .set("Authorization", `Bearer ${token}`);
    const contactId = list.body[0].id as number;

    const removed = await request(app)
      .delete(`/api/contactos/${contactId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(removed.status).toBe(200);
    expect(removed.body).toEqual({
      message: "Mensaje de contacto eliminado correctamente",
    });

    const afterDelete = await request(app)
      .get("/api/contactos")
      .set("Authorization", `Bearer ${token}`);
    expect(afterDelete.body).toEqual([]);
  });
});
