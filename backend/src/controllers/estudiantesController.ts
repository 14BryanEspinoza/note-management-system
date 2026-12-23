import type { Request, Response } from "express";
import Estudiante from "../models/Estudiante";
import { getErrorMessage } from "../utils/errors";
import { getParam } from "../utils/params";

interface EstudianteInput {
  nombre: string;
  apellido: string;
  numeroIdentificacion: string;
  grado: string;
  correo?: string | null;
}

// Get all students
export const getAll = async (_req: Request, res: Response) => {
  try {
    const estudiantes = await Estudiante.findAll();
    res.json(estudiantes);
  } catch (error) {
    res.status(500).json({ error: getErrorMessage(error) });
  }
};

// Get a student by id
export const getById = async (req: Request, res: Response) => {
  try {
    const estudiante = await Estudiante.findByPk(getParam(req.params.id));
    if (!estudiante) {
      res.status(404).json({ error: "Estudiante no encontrado" });
      return;
    }
    res.json(estudiante);
  } catch (error) {
    res.status(500).json({ error: getErrorMessage(error) });
  }
};

// Create a student
export const create = async (req: Request, res: Response) => {
  try {
    const { nombre, apellido, numeroIdentificacion, grado, correo } =
      req.body as EstudianteInput;
    const estudiante = await Estudiante.create({
      nombre,
      apellido,
      numeroIdentificacion,
      grado,
      correo,
    });
    res.status(201).json(estudiante);
  } catch (error) {
    res.status(400).json({ error: getErrorMessage(error) });
  }
};

// Update a student
export const update = async (req: Request, res: Response) => {
  try {
    const estudiante = await Estudiante.findByPk(getParam(req.params.id));
    if (!estudiante) {
      res.status(404).json({ error: "Estudiante no encontrado" });
      return;
    }

    await estudiante.update(req.body as Partial<EstudianteInput>);
    res.json(estudiante);
  } catch (error) {
    res.status(400).json({ error: getErrorMessage(error) });
  }
};

// Delete a student
export const remove = async (req: Request, res: Response) => {
  try {
    const estudiante = await Estudiante.findByPk(getParam(req.params.id));
    if (!estudiante) {
      res.status(404).json({ error: "Estudiante no encontrado" });
      return;
    }

    await estudiante.destroy();
    res.json({ message: "Estudiante eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ error: getErrorMessage(error) });
  }
};
