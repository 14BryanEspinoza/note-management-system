import request from "supertest";
import type { Express } from "express";
import initDatabase from "../config/initDatabase";
import sequelize from "../config/database";
import Contacto from "../models/Contacto";
import Estudiante from "../models/Estudiante";
import Nota from "../models/Nota";
import Sesion from "../models/Sesion";
import Usuario from "../models/Usuario";

export const TEST_USER = {
  nombre: "Administrador",
  usuario: "admin",
  password: "admin123",
};

export const setupDatabase = async (): Promise<void> => {
  await initDatabase();
  await sequelize.query("PRAGMA foreign_keys = ON;");
};

export const resetDatabase = async (): Promise<void> => {
  await Nota.destroy({ where: {} });
  await Sesion.destroy({ where: {} });
  await Contacto.destroy({ where: {} });
  await Estudiante.destroy({ where: {} });
  await Usuario.destroy({ where: {} });
};

export const createTestUser = async (
  overrides: Partial<{
    nombre: string;
    usuario: string;
    password: string;
  }> = {},
): Promise<Usuario> => {
  const data = { ...TEST_USER, ...overrides };
  const salt = Usuario.generateSalt();
  return Usuario.create({
    nombre: data.nombre,
    usuario: data.usuario,
    salt,
    passwordHash: Usuario.hashPassword(data.password, salt),
  });
};

export const loginAs = async (
  app: Express,
  usuario = TEST_USER.usuario,
  password = TEST_USER.password,
): Promise<string> => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({ usuario, password });
  if (response.status !== 200) {
    throw new Error(
      `Login failed with status ${response.status}: ${JSON.stringify(response.body)}`,
    );
  }
  return response.body.token as string;
};

export const createStudent = async (
  app: Express,
  token: string,
  payload: Record<string, unknown> = {},
) => {
  const body = {
    nombre: "Ana",
    apellido: "Martínez",
    numeroIdentificacion: "001-250101-1001A",
    anio: 3,
    trimestre: 2,
    correo: "ana@example.test",
    ...payload,
  };
  return request(app)
    .post("/api/estudiantes")
    .set("Authorization", `Bearer ${token}`)
    .send(body);
};

export const createNote = async (
  app: Express,
  token: string,
  estudianteId: number,
  payload: Record<string, unknown> = {},
) => {
  const body = {
    estudianteId,
    materia: "Programación I",
    calificacion: 85,
    ...payload,
  };
  return request(app)
    .post("/api/notas")
    .set("Authorization", `Bearer ${token}`)
    .send(body);
};
