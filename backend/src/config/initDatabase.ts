import sequelize from "./database";
import "../models/Nota";
import { getErrorMessage } from "../utils/errors";

const initDatabase = async (): Promise<void> => {
  try {
    // Remove the backup table left behind by previous `alter` runs.
    await sequelize.query("DROP TABLE IF EXISTS Estudiantes_backup;");
    await sequelize.sync();
    console.log("✅ Base de datos sincronizada correctamente");
  } catch (error) {
    console.error(
      "❌ Error al sincronizar base de datos:",
      getErrorMessage(error),
    );
  }
};

export default initDatabase;
