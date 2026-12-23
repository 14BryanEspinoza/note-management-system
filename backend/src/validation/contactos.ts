import { z } from "zod";
import { requiredText } from "./common";

export const createContactoSchema = z.strictObject(
  {
    nombre: requiredText("El nombre", 100),
    correo: z
      .string({ error: "El correo electrónico es obligatorio" })
      .trim()
      .min(1, { error: "El correo electrónico es obligatorio" })
      .email({ error: "El correo electrónico no es válido" })
      .max(100, {
        error: "El correo electrónico no puede superar 100 caracteres",
      }),
    asunto: requiredText("El asunto", 150),
    mensaje: requiredText("El mensaje", 5000),
  },
  { error: "La solicitud contiene campos no permitidos" },
);

export const updateContactoSchema = createContactoSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    error: "Debe enviar al menos un campo para actualizar",
  });

export type CreateContactoInput = z.infer<typeof createContactoSchema>;
export type UpdateContactoInput = z.infer<typeof updateContactoSchema>;
