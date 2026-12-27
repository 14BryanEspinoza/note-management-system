import path from "node:path";
import dotenv from "dotenv";
import { z } from "zod";

// Resolve paths relative to the backend package root (works from src and dist).
const backendRoot = path.resolve(__dirname, "../..");

dotenv.config({ path: path.resolve(backendRoot, ".env"), quiet: true });

const optionalNonEmptyString = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? undefined : value,
  z.string().trim().min(1).optional(),
);

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"], {
      error: "NODE_ENV debe ser development, test o production",
    })
    .default("development"),
  PORT: z.coerce
    .number({ error: "PORT debe ser un número entero entre 1 y 65535" })
    .int({ error: "PORT debe ser un número entero entre 1 y 65535" })
    .min(1, { error: "PORT debe ser un número entero entre 1 y 65535" })
    .max(65535, { error: "PORT debe ser un número entero entre 1 y 65535" })
    .default(5000),
  DATABASE_PATH: z
    .string()
    .trim()
    .min(1, { error: "DATABASE_PATH no puede estar vacío" })
    .default("./database.sqlite"),
  CORS_ORIGIN: z
    .string()
    .trim()
    .min(1, { error: "CORS_ORIGIN no puede estar vacío" })
    .default("http://localhost:5173"),
  SESSION_HOURS: z.coerce
    .number({ error: "SESSION_HOURS debe ser un número positivo" })
    .positive({ error: "SESSION_HOURS debe ser un número positivo" })
    .max(168, { error: "SESSION_HOURS no puede ser mayor que 168 horas" })
    .default(8),
  ADMIN_NAME: optionalNonEmptyString,
  ADMIN_USER: optionalNonEmptyString,
  ADMIN_PASSWORD: optionalNonEmptyString,
  SEED_ADMIN_NOMBRE: optionalNonEmptyString,
  SEED_ADMIN_USUARIO: optionalNonEmptyString,
  SEED_ADMIN_PASSWORD: optionalNonEmptyString,
});

const parsedEnv = envSchema.safeParse({
  NODE_ENV: process.env.NODE_ENV,
  PORT: process.env.PORT,
  DATABASE_PATH: process.env.DATABASE_PATH,
  CORS_ORIGIN: process.env.CORS_ORIGIN,
  SESSION_HOURS: process.env.SESSION_HOURS,
  ADMIN_NAME: process.env.ADMIN_NAME,
  ADMIN_USER: process.env.ADMIN_USER,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  SEED_ADMIN_NOMBRE: process.env.SEED_ADMIN_NOMBRE,
  SEED_ADMIN_USUARIO: process.env.SEED_ADMIN_USUARIO,
  SEED_ADMIN_PASSWORD: process.env.SEED_ADMIN_PASSWORD,
});

if (!parsedEnv.success) {
  const details = parsedEnv.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`Configuración de entorno inválida: ${details}`);
}

const rawEnv = parsedEnv.data;

const resolveDatabasePath = (value: string): string => {
  if (value === ":memory:") return value;
  return path.isAbsolute(value) ? value : path.resolve(backendRoot, value);
};

const corsOrigins = rawEnv.CORS_ORIGIN.split(",")
  .map((origin) => origin.trim())
  .filter((origin) => origin.length > 0);

if (rawEnv.NODE_ENV === "production" && corsOrigins.includes("*")) {
  throw new Error(
    "Configuración de entorno inválida: CORS_ORIGIN no puede ser '*' en producción",
  );
}

export const env = Object.freeze({
  nodeEnv: rawEnv.NODE_ENV,
  isProduction: rawEnv.NODE_ENV === "production",
  isTest: rawEnv.NODE_ENV === "test",
  port: rawEnv.PORT,
  databasePath: resolveDatabasePath(rawEnv.DATABASE_PATH),
  corsOrigin: rawEnv.CORS_ORIGIN,
  corsOrigins: Object.freeze(corsOrigins.length > 0 ? corsOrigins : ["*"]),
  sessionHours: rawEnv.SESSION_HOURS,
  seedAdmin: Object.freeze({
    nombre: rawEnv.ADMIN_NAME ?? rawEnv.SEED_ADMIN_NOMBRE,
    usuario: rawEnv.ADMIN_USER ?? rawEnv.SEED_ADMIN_USUARIO,
    password: rawEnv.ADMIN_PASSWORD ?? rawEnv.SEED_ADMIN_PASSWORD,
  }),
});

export default env;
