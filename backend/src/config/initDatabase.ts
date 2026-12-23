import { QueryTypes } from "sequelize";
import sequelize from "./database";
import "../models/Estudiante";
import "../models/Nota";
import "../models/Usuario";
import "../models/Sesion";
import "../models/Contacto";

/**
 * Synchronizes the canonical schema without destructive operations.
 *
 * `sync()` only creates missing tables and keeps existing data. It never runs
 * `force` or `alter`, so schema changes on existing databases require an
 * explicit migration command (see `src/scripts/migrateGrado.ts`).
 */
const initDatabase = async (): Promise<void> => {
  await sequelize.query("PRAGMA foreign_keys = ON;");
  await sequelize.sync();

  const columns = (await sequelize.query("PRAGMA table_info(`Estudiantes`)", {
    type: QueryTypes.SELECT,
  })) as Array<{ name: string }>;
  const columnNames = new Set(columns.map((column) => column.name));
  if (
    !columnNames.has("anio") ||
    !columnNames.has("trimestre") ||
    columnNames.has("grado")
  ) {
    throw new Error(
      "La tabla Estudiantes usa un esquema anterior. Ejecute `pnpm migrate:grado` antes de iniciar el servidor.",
    );
  }
};

export default initDatabase;
