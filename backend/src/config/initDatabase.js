const sequelize = require("./database");
const Estudiante = require("../models/Estudiante");
const Nota = require("../models/Nota");

const initDatabase = async () => {
  try {
    await sequelize.sync({ alter: true });
    console.log("✅ Base de datos sincronizada correctamente");
  } catch (error) {
    console.error("❌ Error al sincronizar base de datos:", error);
    process.exit(1);
  }
};

module.exports = initDatabase;
