import { QueryTypes } from "sequelize";
import sequelize from "../config/database";
import initDatabase from "../config/initDatabase";
import { getErrorMessage } from "../utils/errors";

/**
 * One-time, explicit migration from the legacy `Estudiantes.grado` column to
 * the canonical `anio` (1-5) and `trimestre` (1-3) columns.
 *
 * It is never executed automatically at startup. The legacy rows are copied
 * into `Estudiantes_grado_backup` before rebuilding the table, so no data is
 * lost. Run with `pnpm migrate:grado` and stop the server first.
 */

const BACKUP_TABLE = "Estudiantes_grado_backup";

interface LegacyEstudianteRow {
  id: number;
  nombre: string;
  apellido: string;
  numeroIdentificacion: string;
  grado: string | null;
  correo: string | null;
  createdAt: string;
  updatedAt: string;
}

interface CanonicalEstudianteRow {
  id: number;
  nombre: string;
  apellido: string;
  numeroIdentificacion: string;
  anio: number;
  trimestre: number;
  correo: string | null;
  createdAt: string;
  updatedAt: string;
}

export const mapGradoToAnioTrimestre = (
  grado: unknown,
): { anio: number; trimestre: number } => {
  const text = String(grado ?? "").trim();
  const match = text.match(/\d+/);
  const parsed = match ? Number(match[0]) : Number.NaN;
  const anio =
    Number.isInteger(parsed) && parsed >= 1 && parsed <= 5 ? parsed : 1;
  return { anio, trimestre: 1 };
};

const tableExists = async (name: string): Promise<boolean> => {
  const rows = (await sequelize.query(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name = :name",
    { replacements: { name }, type: QueryTypes.SELECT },
  )) as Array<{ name: string }>;
  return rows.some((row) => row.name === name);
};

const getColumns = async (table: string): Promise<Set<string>> => {
  const rows = (await sequelize.query(`PRAGMA table_info(\`${table}\`)`, {
    type: QueryTypes.SELECT,
  })) as Array<{ name: string }>;
  return new Set(rows.map((row) => row.name));
};

const migrate = async (): Promise<void> => {
  if (!(await tableExists("Estudiantes"))) {
    await initDatabase();
    console.log(
      "No existía la tabla Estudiantes; se creó el esquema canónico.",
    );
    return;
  }

  const columns = await getColumns("Estudiantes");
  const hasGrado = columns.has("grado");
  const hasAnio = columns.has("anio");
  const hasTrimestre = columns.has("trimestre");

  if (hasAnio && hasTrimestre && !hasGrado) {
    console.log(
      "La tabla Estudiantes ya usa el esquema canónico; nada que migrar.",
    );
    return;
  }

  if (!hasGrado || hasAnio || hasTrimestre) {
    throw new Error(
      "La tabla Estudiantes tiene un esquema inesperado; no se modificó.",
    );
  }

  if (await tableExists(BACKUP_TABLE)) {
    throw new Error(
      `La tabla de respaldo ${BACKUP_TABLE} ya existe; renómbrela o elimínela manualmente antes de migrar.`,
    );
  }

  const legacyRows = (await sequelize.query(
    "SELECT * FROM `Estudiantes` ORDER BY `id`",
    { type: QueryTypes.SELECT },
  )) as LegacyEstudianteRow[];

  const mappedRows: CanonicalEstudianteRow[] = legacyRows.map((row) => {
    const trimmedCorreo = row.correo?.trim() ?? "";
    return {
      id: row.id,
      nombre: row.nombre,
      apellido: row.apellido,
      numeroIdentificacion: row.numeroIdentificacion,
      ...mapGradoToAnioTrimestre(row.grado),
      correo: trimmedCorreo === "" ? null : trimmedCorreo,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  });

  await sequelize.query("PRAGMA foreign_keys = OFF;");
  let transactionOpen = false;

  try {
    await sequelize.query("BEGIN IMMEDIATE;");
    transactionOpen = true;

    await sequelize.query(
      `CREATE TABLE \`${BACKUP_TABLE}\` AS SELECT * FROM \`Estudiantes\`;`,
    );
    await sequelize.query("DROP TABLE `Estudiantes`;");
    await sequelize.query(`
      CREATE TABLE \`Estudiantes\` (
        \`id\` INTEGER PRIMARY KEY AUTOINCREMENT,
        \`nombre\` VARCHAR(100) NOT NULL,
        \`apellido\` VARCHAR(100) NOT NULL,
        \`numeroIdentificacion\` VARCHAR(20) NOT NULL UNIQUE,
        \`anio\` INTEGER NOT NULL,
        \`trimestre\` INTEGER NOT NULL,
        \`correo\` VARCHAR(100),
        \`createdAt\` DATETIME NOT NULL,
        \`updatedAt\` DATETIME NOT NULL
      );
    `);

    for (const row of mappedRows) {
      await sequelize.query(
        `INSERT INTO \`Estudiantes\`
          (\`id\`, \`nombre\`, \`apellido\`, \`numeroIdentificacion\`, \`anio\`, \`trimestre\`, \`correo\`, \`createdAt\`, \`updatedAt\`)
         VALUES
          (:id, :nombre, :apellido, :numeroIdentificacion, :anio, :trimestre, :correo, :createdAt, :updatedAt)`,
        { replacements: { ...row } },
      );
    }

    const countRows = (await sequelize.query(
      "SELECT COUNT(*) AS count FROM `Estudiantes`",
      { type: QueryTypes.SELECT },
    )) as Array<{ count: number }>;
    const migratedCount = Number(countRows[0]?.count ?? -1);
    if (migratedCount !== mappedRows.length) {
      throw new Error(
        `Verificación fallida: se esperaban ${mappedRows.length} filas y hay ${migratedCount}.`,
      );
    }

    await sequelize.query("COMMIT;");
    transactionOpen = false;
  } catch (error) {
    if (transactionOpen) {
      try {
        await sequelize.query("ROLLBACK;");
      } catch {
        // Keep the original migration error.
      }
    }
    throw error;
  } finally {
    await sequelize.query("PRAGMA foreign_keys = ON;");
  }

  console.log(
    `✅ Migración completada: ${mappedRows.length} estudiantes migrados. Respaldo en ${BACKUP_TABLE}.`,
  );
};

void migrate()
  .catch((error) => {
    console.error("❌ Error en la migración:", getErrorMessage(error));
    process.exitCode = 1;
  })
  .finally(async () => {
    await sequelize.close();
  });
