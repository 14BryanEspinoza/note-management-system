import { z } from "zod";
import { requiredText } from "./common";

const estudianteIdSchema = z.coerce
  .number({ error: "El estudiante es obligatorio" })
  .int({ error: "El estudiante es obligatorio" })
  .positive({ error: "El estudiante es obligatorio" });

const calificacionSchema = z.coerce
  .number({ error: "La calificación debe ser un número entre 0 y 100" })
  .refine((value) => Number.isFinite(value), {
    error: "La calificación debe ser un número entre 0 y 100",
  })
  .min(0, { error: "La calificación debe estar entre 0 y 100" })
  .max(100, { error: "La calificación debe estar entre 0 y 100" });

export const createNotaSchema = z.strictObject(
  {
    estudianteId: estudianteIdSchema,
    materia: requiredText("La materia", 100),
    calificacion: calificacionSchema,
  },
  { error: "La solicitud contiene campos no permitidos" },
);

export const updateNotaSchema = createNotaSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    error: "Debe enviar al menos un campo para actualizar",
  });

export type CreateNotaInput = z.infer<typeof createNotaSchema>;
export type UpdateNotaInput = z.infer<typeof updateNotaSchema>;
