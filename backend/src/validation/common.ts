import { z } from "zod";

export const requiredText = (label: string, max: number) =>
  z
    .string({ error: `${label} es obligatorio` })
    .trim()
    .min(1, { error: `${label} es obligatorio` })
    .max(max, { error: `${label} no puede superar ${max} caracteres` });

export const idParamSchema = z.strictObject(
  {
    id: z.coerce
      .number({ error: "El identificador debe ser un número entero positivo" })
      .int({ error: "El identificador debe ser un número entero positivo" })
      .positive({
        error: "El identificador debe ser un número entero positivo",
      }),
  },
  { error: "La solicitud contiene campos no permitidos" },
);
