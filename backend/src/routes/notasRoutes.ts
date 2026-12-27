import { Router } from "express";
import * as notasController from "../controllers/notasController";

const router = Router();

router.get("/", notasController.getAll);
router.get("/estudiante/:id", notasController.getByEstudiante);
router.post("/", notasController.create);
router.put("/:id", notasController.update);
router.delete("/:id", notasController.remove);

export default router;
