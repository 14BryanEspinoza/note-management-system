import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import app from "../app";
import {
  createStudent,
  createTestUser,
  loginAs,
  resetDatabase,
  setupDatabase,
} from "../test/helpers";

describe("Estudiantes endpoints", () => {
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

  it("creates, lists, reads, updates and deletes a student", async () => {
    const created = await createStudent(app, token, {
      anio: "4",
      trimestre: "3",
    });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      nombre: "Ana",
      apellido: "Martínez",
      numeroIdentificacion: "001-250101-1001A",
      anio: 4,
      trimestre: 3,
      correo: "ana@example.test",
    });

    const list = await request(app)
      .get("/api/estudiantes")
      .set("Authorization", `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);

    const detail = await request(app)
      .get(`/api/estudiantes/${created.body.id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(detail.status).toBe(200);
    expect(detail.body.id).toBe(created.body.id);

    const updated = await request(app)
      .put(`/api/estudiantes/${created.body.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ nombre: "Ana María", correo: "" });
    expect(updated.status).toBe(200);
    expect(updated.body.nombre).toBe("Ana María");
    expect(updated.body.correo).toBeNull();

    const removed = await request(app)
      .delete(`/api/estudiantes/${created.body.id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(removed.status).toBe(200);
    expect(removed.body).toEqual({
      message: "Estudiante eliminado correctamente",
    });

    const afterDelete = await request(app)
      .get("/api/estudiantes")
      .set("Authorization", `Bearer ${token}`);
    expect(afterDelete.body).toEqual([]);
  });

  it("returns 404 for unknown students", async () => {
    for (const method of ["get", "put", "delete"] as const) {
      const client = request(app);
      const response = await client[method]("/api/estudiantes/999")
        .set("Authorization", `Bearer ${token}`)
        .send(method === "put" ? { nombre: "Nadie" } : undefined);
      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: "Estudiante no encontrado" });
    }
  });

  it("rejects invalid identifiers", async () => {
    const invalidString = await request(app)
      .get("/api/estudiantes/abc")
      .set("Authorization", `Bearer ${token}`);
    expect(invalidString.status).toBe(400);

    const invalidNumber = await request(app)
      .get("/api/estudiantes/0")
      .set("Authorization", `Bearer ${token}`);
    expect(invalidNumber.status).toBe(400);
  });

  it("validates required fields, ranges, email and unknown fields", async () => {
    const missing = await request(app)
      .post("/api/estudiantes")
      .set("Authorization", `Bearer ${token}`)
      .send({});
    expect(missing.status).toBe(400);
    expect(missing.body.error).toBeTruthy();

    const cases: Array<Record<string, unknown>> = [
      {
        nombre: "",
        apellido: "Pérez",
        numeroIdentificacion: "X1",
        anio: 1,
        trimestre: 1,
      },
      {
        nombre: "Ana",
        apellido: "Pérez",
        numeroIdentificacion: "X2",
        anio: 0,
        trimestre: 1,
      },
      {
        nombre: "Ana",
        apellido: "Pérez",
        numeroIdentificacion: "X3",
        anio: 6,
        trimestre: 1,
      },
      {
        nombre: "Ana",
        apellido: "Pérez",
        numeroIdentificacion: "X4",
        anio: 1,
        trimestre: 4,
      },
      {
        nombre: "Ana",
        apellido: "Pérez",
        numeroIdentificacion: "X5",
        anio: 1,
        trimestre: 1,
        correo: "no-es-correo",
      },
      {
        nombre: "Ana",
        apellido: "Pérez",
        numeroIdentificacion: "X6",
        anio: 1,
        trimestre: 1,
        grado: "5",
      },
      {
        nombre: "Ana",
        apellido: "Pérez",
        numeroIdentificacion: "X7",
        anio: 1,
        trimestre: 1,
        id: 1,
      },
    ];

    for (const payload of cases) {
      const response = await request(app)
        .post("/api/estudiantes")
        .set("Authorization", `Bearer ${token}`)
        .send(payload);
      expect(response.status).toBe(400);
    }
  });

  it("rejects empty or unknown-field updates", async () => {
    const created = await createStudent(app, token);

    const empty = await request(app)
      .put(`/api/estudiantes/${created.body.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({});
    expect(empty.status).toBe(400);

    const unknown = await request(app)
      .put(`/api/estudiantes/${created.body.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ grado: "4" });
    expect(unknown.status).toBe(400);
  });

  it("rejects duplicate identification numbers with 409", async () => {
    await createStudent(app, token);
    const duplicate = await createStudent(app, token, { nombre: "Otra" });

    expect(duplicate.status).toBe(409);
    expect(duplicate.body).toEqual({
      error: "Ya existe un estudiante con ese número de identificación",
    });
  });
});
