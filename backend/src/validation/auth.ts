import { z } from "zod";
import { requiredText } from "./common";

export const loginSchema = z.strictObject(
  {
    usuario: requiredText("El usuario", 50),
    password: z
      .string({ error: "La contraseña es obligatoria" })
      .min(1, { error: "La contraseña es obligatoria" })
      .max(200, {
        error: "La contraseña no puede superar 200 caracteres",
      }),
  },
  { error: "La solicitud contiene campos no permitidos" },
);

export type LoginInput = z.infer<typeof loginSchema>;
