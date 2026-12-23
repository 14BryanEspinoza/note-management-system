import type { Request, Response } from "express";
import Estudiante from "../models/Estudiante";
import { AppError } from "../utils/errors";
import { parseIdParam, parseInput } from "../utils/validation";
import {
  createEstudianteSchema,
  updateEstudianteSchema,
} from "../validation/estudiantes";

// Get all students
export const getAll = async (_req: Request, res: Response) => {
  const estudiantes = await Estudiante.findAll();
  res.json(estudiantes);
};

// Get a student by id
export const getById = async (req: Request, res: Response) => {
  const id = parseIdParam(req.params);
  const estudiante = await Estudiante.findByPk(id);
  if (!estudiante) {
    throw new AppError(404, "Estudiante no encontrado");
  }
  res.json(estudiante);
};

// Create a student
export const create = async (req: Request, res: Response) => {
  const input = parseInput(createEstudianteSchema, req.body);
  const estudiante = await Estudiante.create({
    ...input,
    correo: input.correo ?? null,
  });
  res.status(201).json(estudiante);
};

// Update a student
export const update = async (req: Request, res: Response) => {
  const id = parseIdParam(req.params);
  const input = parseInput(updateEstudianteSchema, req.body);

  const estudiante = await Estudiante.findByPk(id);
  if (!estudiante) {
    throw new AppError(404, "Estudiante no encontrado");
  }

  await estudiante.update(input);
  res.json(estudiante);
};

// Delete a student
export const remove = async (req: Request, res: Response) => {
  const id = parseIdParam(req.params);
  const estudiante = await Estudiante.findByPk(id);
  if (!estudiante) {
    throw new AppError(404, "Estudiante no encontrado");
  }

  await estudiante.destroy();
  res.json({ message: "Estudiante eliminado correctamente" });
};
