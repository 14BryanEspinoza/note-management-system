const Estudiante = require("../models/Estudiante");
const Nota = require("../models/Nota");
const { Op } = require("sequelize");

// Reportes generales
exports.getReporteGeneral = async (req, res) => {
  try {
    const estudiantes = await Estudiante.findAll({ include: Nota });

    const reporte = estudiantes.map((est) => {
      const calificaciones = est.Nota.map((n) => parseFloat(n.calificacion));
      const promedio =
        calificaciones.length > 0
          ? (calificaciones.reduce((a, b) => a + b) / calificaciones.length).toFixed(2)
          : 0;

      return {
        id: est.id,
        nombre: `${est.nombre} ${est.apellido}`,
        numeroIdentificacion: est.numeroIdentificacion,
        grado: est.grado,
        promedio: parseFloat(promedio),
        cantidadNotas: calificaciones.length,
      };
    });

    res.json(reporte);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Estadísticas generales
exports.getEstadisticas = async (req, res) => {
  try {
    const totalEstudiantes = await Estudiante.count();
    const totalNotas = await Nota.count();

    const notas = await Nota.findAll();
    const calificaciones = notas.map((n) => parseFloat(n.calificacion));
    const promedioGeneral =
      calificaciones.length > 0
        ? (
            calificaciones.reduce((a, b) => a + b) / calificaciones.length
          ).toFixed(2)
        : 0;

    const mejorCalificacion =
      calificaciones.length > 0 ? Math.max(...calificaciones) : 0;
    const peorCalificacion =
      calificaciones.length > 0 ? Math.min(...calificaciones) : 0;

    const estudiantes = await Estudiante.findAll({ include: Nota });
    const estudiantesPorDebajo60 = estudiantes.filter((est) => {
      if (!est.Nota || est.Nota.length === 0) return false;
      const calificaciones = est.Nota.map((n) => parseFloat(n.calificacion));
      const promedio = calificaciones.reduce((a, b) => a + b) / calificaciones.length;
      return promedio < 60;
    }).length;

    res.json({
      totalEstudiantes,
      totalNotas,
      promedioGeneral: parseFloat(promedioGeneral),
      mejorCalificacion,
      peorCalificacion,
      estudiantesPorDebajo60,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Reporte individual de estudiante
exports.getReporteByEstudiante = async (req, res) => {
  try {
    const estudiante = await Estudiante.findByPk(req.params.id, {
      include: Nota,
    });
    if (!estudiante) {
      return res.status(404).json({ error: "Estudiante no encontrado" });
    }

    const notas = estudiante.Nota.map((n) => ({
      id: n.id,
      materia: n.materia,
      calificacion: parseFloat(n.calificacion),
      fecha: n.createdAt,
    }));

    const calificaciones = notas.map((n) => n.calificacion);
    const promedio =
      calificaciones.length > 0
        ? parseFloat(
            (
              calificaciones.reduce((a, b) => a + b) / calificaciones.length
            ).toFixed(2),
          )
        : 0;

    res.json({
      estudiante: {
        id: estudiante.id,
        nombre: `${estudiante.nombre} ${estudiante.apellido}`,
        numeroIdentificacion: estudiante.numeroIdentificacion,
        grado: estudiante.grado,
        correo: estudiante.correo,
      },
      promedio,
      totalNotas: notas.length,
      notas,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
