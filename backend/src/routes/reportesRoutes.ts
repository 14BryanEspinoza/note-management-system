import { Router } from "express";
import * as reportesController from "../controllers/reportesController";

const router = Router();

router.get("/general", reportesController.getReporteGeneral);
router.get("/estadisticas", reportesController.getEstadisticas);
router.get("/estudiante/:id", reportesController.getReporteByEstudiante);

export default router;
