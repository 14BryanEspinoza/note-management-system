import { z } from "zod";
import { requiredText } from "./common";

const anioSchema = z.coerce
  .number({ error: "El año debe ser un número entero entre 1 y 5" })
  .int({ error: "El año debe ser un número entero entre 1 y 5" })
  .min(1, { error: "El año debe estar entre 1 y 5" })
  .max(5, { error: "El año debe estar entre 1 y 5" });

const trimestreSchema = z.coerce
  .number({ error: "El trimestre debe ser un número entero entre 1 y 3" })
  .int({ error: "El trimestre debe ser un número entero entre 1 y 3" })
  .min(1, { error: "El trimestre debe estar entre 1 y 3" })
  .max(3, { error: "El trimestre debe estar entre 1 y 3" });

const correoSchema = z.preprocess(
  (value) => {
    if (typeof value === "string") {
      const trimmed = value.trim();
      return trimmed === "" ? null : trimmed;
    }
    return value;
  },
  z
    .string({ error: "El correo electrónico no es válido" })
    .email({ error: "El correo electrónico no es válido" })
    .max(100, {
      error: "El correo electrónico no puede superar 100 caracteres",
    })
    .nullable(),
);

export const createEstudianteSchema = z.strictObject(
  {
    nombre: requiredText("El nombre", 100),
    apellido: requiredText("El apellido", 100),
    numeroIdentificacion: requiredText("El número de identificación", 20),
    anio: anioSchema,
    trimestre: trimestreSchema,
    correo: correoSchema.optional(),
  },
  { error: "La solicitud contiene campos no permitidos" },
);

export const updateEstudianteSchema = createEstudianteSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    error: "Debe enviar al menos un campo para actualizar",
  });

export type CreateEstudianteInput = z.infer<typeof createEstudianteSchema>;
export type UpdateEstudianteInput = z.infer<typeof updateEstudianteSchema>;
