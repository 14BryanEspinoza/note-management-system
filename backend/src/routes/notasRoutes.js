const express = require("express");
const router = express.Router();
const notasController = require("../controllers/notasController");

router.get("/", notasController.getAll);
router.get("/estudiante/:id", notasController.getByEstudiante);
router.post("/", notasController.create);
router.put("/:id", notasController.update);
router.delete("/:id", notasController.delete);

module.exports = router;
