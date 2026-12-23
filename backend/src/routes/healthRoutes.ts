import { Router } from "express";
import sequelize from "../config/database";
import { getErrorMessage } from "../utils/errors";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    await sequelize.authenticate();
    await sequelize.query("SELECT 1");
    res.json({ status: "ok", database: "ok" });
  } catch (error) {
    console.error("Health check falló:", getErrorMessage(error));
    res.status(503).json({
      status: "error",
      error: "Base de datos no disponible",
    });
  }
});

export default router;
