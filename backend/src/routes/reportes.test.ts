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

describe("Reportes endpoints", () => {
  let token: string;

  const seedTwoStudents = async () => {
    const ana = await createStudent(app, token, {
      nombre: "Ana",
      apellido: "Martínez",
      numeroIdentificacion: "ID-ANA",
      anio: 5,
      trimestre: 3,
    });
    const luis = await createStudent(app, token, {
      nombre: "Luis",
      apellido: "García",
      numeroIdentificacion: "ID-LUIS",
      anio: 2,
      trimestre: 1,
    });
    await createNote(app, token, ana.body.id, {
      materia: "Programación I",
      calificacion: 80,
    });
    await createNote(app, token, ana.body.id, {
      materia: "Bases de Datos",
      calificacion: 40,
    });
    await createNote(app, token, luis.body.id, {
      materia: "Programación I",
      calificacion: 50,
    });
    return { anaId: ana.body.id as number, luisId: luis.body.id as number };
  };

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

  it("requires authentication for every report", async () => {
    for (const path of [
      "/api/reportes/general",
      "/api/reportes/estadisticas",
      "/api/reportes/estudiante/1",
    ]) {
      const response = await request(app).get(path);
      expect(response.status).toBe(401);
    }
  });

  it("returns an empty report with zeroed statistics when there is no data", async () => {
    const general = await request(app)
      .get("/api/reportes/general")
      .set("Authorization", `Bearer ${token}`);
    expect(general.status).toBe(200);
    expect(general.body).toEqual([]);

    const stats = await request(app)
      .get("/api/reportes/estadisticas")
      .set("Authorization", `Bearer ${token}`);
    expect(stats.status).toBe(200);
    expect(stats.body).toEqual({
      totalEstudiantes: 0,
      totalNotas: 0,
      promedioGeneral: 0,
      mejorCalificacion: 0,
      peorCalificacion: 0,
      estudiantesPorDebajo60: 0,
    });
  });

  it("returns the general report with averages, year and trimester", async () => {
    await seedTwoStudents();

    const response = await request(app)
      .get("/api/reportes/general")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          nombre: "Ana Martínez",
          numeroIdentificacion: "ID-ANA",
          anio: 5,
          trimestre: 3,
          promedio: 60,
          cantidadNotas: 2,
        }),
        expect.objectContaining({
          nombre: "Luis García",
          numeroIdentificacion: "ID-LUIS",
          anio: 2,
          trimestre: 1,
          promedio: 50,
          cantidadNotas: 1,
        }),
      ]),
    );
  });

  it("returns aggregated statistics", async () => {
    await seedTwoStudents();

    const response = await request(app)
      .get("/api/reportes/estadisticas")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      totalEstudiantes: 2,
      totalNotas: 3,
      promedioGeneral: 56.67,
      mejorCalificacion: 80,
      peorCalificacion: 40,
      estudiantesPorDebajo60: 1,
    });
  });

  it("returns an individual report and 404 for unknown students", async () => {
    const { anaId } = await seedTwoStudents();

    const response = await request(app)
      .get(`/api/reportes/estudiante/${anaId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.estudiante).toMatchObject({
      id: anaId,
      nombre: "Ana Martínez",
      numeroIdentificacion: "ID-ANA",
      anio: 5,
      trimestre: 3,
    });
    expect(response.body.promedio).toBe(60);
    expect(response.body.totalNotas).toBe(2);
    expect(response.body.notas).toHaveLength(2);
    expect(response.body.notas[0]).toEqual(
      expect.objectContaining({
        materia: expect.any(String),
        calificacion: expect.any(Number),
        fecha: expect.any(String),
      }),
    );

    const missing = await request(app)
      .get("/api/reportes/estudiante/999")
      .set("Authorization", `Bearer ${token}`);
    expect(missing.status).toBe(404);
    expect(missing.body).toEqual({ error: "Estudiante no encontrado" });
  });
});
