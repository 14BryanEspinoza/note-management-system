import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import app from "../app";
import {
  createNote,
  createStudent,
  createTestUser,
  loginAs,
  resetDatabase,
  setupDatabase,
} from "../test/helpers";

describe("Notas endpoints", () => {
  let token: string;
  let studentId: number;

  beforeAll(async () => {
    await setupDatabase();
  });

  beforeEach(async () => {
    await resetDatabase();
    await createTestUser();
    token = await loginAs(app);
    const student = await createStudent(app, token);
    studentId = student.body.id;
  });

  afterAll(async () => {
    // Handled by the shared setup file.
  });

  it("creates, lists with relations, filters, updates and deletes notes", async () => {
    const created = await createNote(app, token, studentId, {
      calificacion: "88.5",
    });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      estudianteId: studentId,
      materia: "Programación I",
      calificacion: 88.5,
    });

    const list = await request(app)
      .get("/api/notas")
      .set("Authorization", `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].Estudiante).toMatchObject({
      id: studentId,
      nombre: "Ana",
    });

    const byStudent = await request(app)
      .get(`/api/notas/estudiante/${studentId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(byStudent.status).toBe(200);
    expect(byStudent.body).toHaveLength(1);

    const otherStudent = await request(app)
      .get("/api/notas/estudiante/999")
      .set("Authorization", `Bearer ${token}`);
    expect(otherStudent.status).toBe(200);
    expect(otherStudent.body).toEqual([]);

    const updated = await request(app)
      .put(`/api/notas/${created.body.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ calificacion: 95 });
    expect(updated.status).toBe(200);
    expect(updated.body.calificacion).toBe(95);

    const removed = await request(app)
      .delete(`/api/notas/${created.body.id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(removed.status).toBe(200);
    expect(removed.body).toEqual({ message: "Nota eliminada correctamente" });
  });

  it("accepts boundary grades 0 and 100", async () => {
    const zero = await createNote(app, token, studentId, { calificacion: 0 });
    expect(zero.status).toBe(201);

    const hundred = await createNote(app, token, studentId, {
      calificacion: 100,
    });
    expect(hundred.status).toBe(201);
  });

  it("validates grades, required fields and unknown fields", async () => {
    const cases: Array<Record<string, unknown>> = [
      { estudianteId: studentId, materia: "Matemática", calificacion: -1 },
      { estudianteId: studentId, materia: "Matemática", calificacion: 101 },
      { estudianteId: studentId, materia: "Matemática", calificacion: "abc" },
      { estudianteId: studentId, materia: "", calificacion: 80 },
      { estudianteId: 0, materia: "Matemática", calificacion: 80 },
      {
        estudianteId: studentId,
        materia: "Matemática",
        calificacion: 80,
        extra: 1,
      },
    ];

    for (const payload of cases) {
      const response = await request(app)
        .post("/api/notas")
        .set("Authorization", `Bearer ${token}`)
        .send(payload);
      expect(response.status).toBe(400);
    }
  });

  it("returns 400 when the student does not exist (foreign key)", async () => {
    const response = await createNote(app, token, 999);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: "El registro relacionado no existe",
    });
  });

  it("returns 404 and 400 for invalid or missing notes on update/delete", async () => {
    const missingUpdate = await request(app)
      .put("/api/notas/999")
      .set("Authorization", `Bearer ${token}`)
      .send({ calificacion: 70 });
    expect(missingUpdate.status).toBe(404);
    expect(missingUpdate.body).toEqual({ error: "Nota no encontrada" });

    const missingDelete = await request(app)
      .delete("/api/notas/999")
      .set("Authorization", `Bearer ${token}`);
    expect(missingDelete.status).toBe(404);

    const emptyUpdate = await request(app)
      .put("/api/notas/999")
      .set("Authorization", `Bearer ${token}`)
      .send({});
    expect(emptyUpdate.status).toBe(400);

    const invalidId = await request(app)
      .delete("/api/notas/abc")
      .set("Authorization", `Bearer ${token}`);
    expect(invalidId.status).toBe(400);
  });

  it("deletes notes when their student is removed (cascade)", async () => {
    await createNote(app, token, studentId);

    const removed = await request(app)
      .delete(`/api/estudiantes/${studentId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(removed.status).toBe(200);

    const list = await request(app)
      .get("/api/notas")
      .set("Authorization", `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body).toEqual([]);
  });
});
