const express = require("express");
const router = express.Router();
const reportesController = require("../controllers/reportesController");

router.get("/general", reportesController.getReporteGeneral);
router.get("/estadisticas", reportesController.getEstadisticas);

module.exports = router;
