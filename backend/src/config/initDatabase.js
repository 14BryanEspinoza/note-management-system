const sequelize = require("./database");
const Estudiante = require("../models/Estudiante");
const Nota = require("../models/Nota");

const initDatabase = async () => {
  try {
    // Limpiar tabla backup de alter anterior si existe
    await sequelize.query("DROP TABLE IF EXISTS Estudiantes_backup;");
    await sequelize.sync();
    console.log("✅ Base de datos sincronizada correctamente");
  } catch (error) {
    console.error("❌ Error al sincronizar base de datos:", error.message);
  }
};

module.exports = initDatabase;
