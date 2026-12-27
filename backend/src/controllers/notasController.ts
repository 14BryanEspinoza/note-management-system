import type { Request, Response } from "express";
import Nota from "../models/Nota";
import Estudiante from "../models/Estudiante";
import { AppError } from "../utils/errors";
import { parseIdParam, parseInput } from "../utils/validation";
import { createNotaSchema, updateNotaSchema } from "../validation/notas";

// Get all grades
export const getAll = async (_req: Request, res: Response) => {
  const notas = await Nota.findAll({ include: Estudiante });
  res.json(notas);
};

// Get grades for a student
export const getByEstudiante = async (req: Request, res: Response) => {
  const estudianteId = parseIdParam(req.params);
  const notas = await Nota.findAll({
    where: { estudianteId },
    include: Estudiante,
  });
  res.json(notas);
};

// Create a grade
export const create = async (req: Request, res: Response) => {
  const input = parseInput(createNotaSchema, req.body);
  const nota = await Nota.create(input);
  res.status(201).json(nota);
};

// Update a grade
export const update = async (req: Request, res: Response) => {
  const id = parseIdParam(req.params);
  const input = parseInput(updateNotaSchema, req.body);

  const nota = await Nota.findByPk(id);
  if (!nota) {
    throw new AppError(404, "Nota no encontrada");
  }

  await nota.update(input);
  res.json(nota);
};

// Delete a grade
export const remove = async (req: Request, res: Response) => {
  const id = parseIdParam(req.params);
  const nota = await Nota.findByPk(id);
  if (!nota) {
    throw new AppError(404, "Nota no encontrada");
  }

  await nota.destroy();
  res.json({ message: "Nota eliminada correctamente" });
};
