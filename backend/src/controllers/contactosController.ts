import type { Request, Response } from "express";
import Contacto from "../models/Contacto";
import { AppError } from "../utils/errors";
import { parseIdParam, parseInput } from "../utils/validation";
import { createContactoSchema } from "../validation/contactos";

// Get all contact messages (protected)
export const getAll = async (_req: Request, res: Response) => {
  const contactos = await Contacto.findAll({
    order: [
      ["createdAt", "DESC"],
      ["id", "DESC"],
    ],
  });
  res.json(contactos);
};

// Create a contact message (public)
export const create = async (req: Request, res: Response) => {
  const input = parseInput(createContactoSchema, req.body);
  await Contacto.create(input);
  res
    .status(201)
    .json({ message: "Mensaje de contacto registrado correctamente" });
};

// Delete a contact message (protected)
export const remove = async (req: Request, res: Response) => {
  const id = parseIdParam(req.params);
  const contacto = await Contacto.findByPk(id);
  if (!contacto) {
    throw new AppError(404, "Mensaje de contacto no encontrado");
  }

  await contacto.destroy();
  res.json({ message: "Mensaje de contacto eliminado correctamente" });
};
