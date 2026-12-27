import { Router } from "express";
import * as estudiantesController from "../controllers/estudiantesController";

const router = Router();

router.get("/", estudiantesController.getAll);
router.get("/:id", estudiantesController.getById);
router.post("/", estudiantesController.create);
router.put("/:id", estudiantesController.update);
router.delete("/:id", estudiantesController.remove);

export default router;
