const express = require("express");
const cors = require("cors");
require("dotenv").config();
const initDatabase = require("./config/initDatabase");

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Inicializar base de datos
initDatabase();

// Rutas de prueba
app.get("/api/health", (req, res) => {
  res.json({ status: "Backend funcionando correctamente" });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en puerto ${PORT}`);
});