import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import initDatabase from "./config/initDatabase";
import estudiantesRoutes from "./routes/estudiantesRoutes";
import notasRoutes from "./routes/notasRoutes";
import reportesRoutes from "./routes/reportesRoutes";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Initialize database
void initDatabase();

// Routes
app.use("/api/estudiantes", estudiantesRoutes);
app.use("/api/notas", notasRoutes);
app.use("/api/reportes", reportesRoutes);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "Backend funcionando correctamente" });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en puerto ${PORT}`);
});
