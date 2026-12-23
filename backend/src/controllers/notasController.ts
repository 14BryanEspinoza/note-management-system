import type { Request, Response } from "express";
import Nota from "../models/Nota";
import Estudiante from "../models/Estudiante";
import { getErrorMessage } from "../utils/errors";
import { getParam } from "../utils/params";

interface NotaInput {
  estudianteId: number;
  materia: string;
  calificacion: number;
}

// Get all grades
export const getAll = async (_req: Request, res: Response) => {
  try {
    const notas = await Nota.findAll({ include: Estudiante });
    res.json(notas);
  } catch (error) {
    res.status(500).json({ error: getErrorMessage(error) });
  }
};

// Get grades for a student
export const getByEstudiante = async (req: Request, res: Response) => {
  try {
    const notas = await Nota.findAll({
      where: { estudianteId: Number(getParam(req.params.id)) },
      include: Estudiante,
    });
    res.json(notas);
  } catch (error) {
    res.status(500).json({ error: getErrorMessage(error) });
  }
};

// Create a grade
export const create = async (req: Request, res: Response) => {
  try {
    const { estudianteId, materia, calificacion } = req.body as NotaInput;
    const nota = await Nota.create({
      estudianteId,
      materia,
      calificacion,
    });
    res.status(201).json(nota);
  } catch (error) {
    res.status(400).json({ error: getErrorMessage(error) });
  }
};

// Update a grade
export const update = async (req: Request, res: Response) => {
  try {
    const nota = await Nota.findByPk(getParam(req.params.id));
    if (!nota) {
      res.status(404).json({ error: "Nota no encontrada" });
      return;
    }

    await nota.update(req.body as Partial<NotaInput>);
    res.json(nota);
  } catch (error) {
    res.status(400).json({ error: getErrorMessage(error) });
  }
};

// Delete a grade
export const remove = async (req: Request, res: Response) => {
  try {
    const nota = await Nota.findByPk(getParam(req.params.id));
    if (!nota) {
      res.status(404).json({ error: "Nota no encontrada" });
      return;
    }

    await nota.destroy();
    res.json({ message: "Nota eliminada correctamente" });
  } catch (error) {
    res.status(500).json({ error: getErrorMessage(error) });
  }
};
