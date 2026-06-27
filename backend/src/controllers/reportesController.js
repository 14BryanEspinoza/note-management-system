const Estudiante = require("../models/Estudiante");
const Nota = require("../models/Nota");
const { Op } = require("sequelize");

// Reportes generales
exports.getReporteGeneral = async (req, res) => {
  try {
    const estudiantes = await Estudiante.findAll({ include: Nota });

    const reporte = estudiantes.map((est) => {
      const notas = est.Notas.map((n) => parseFloat(n.calificacion));
      const promedio =
        notas.length > 0
          ? (notas.reduce((a, b) => a + b) / notas.length).toFixed(2)
          : 0;

      return {
        id: est.id,
        nombre: `${est.nombre} ${est.apellido}`,
        numeroIdentificacion: est.numeroIdentificacion,
        grado: est.grado,
        promedio: parseFloat(promedio),
        cantidadNotas: notas.length,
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

    res.json({
      totalEstudiantes,
      totalNotas,
      promedioGeneral: parseFloat(promedioGeneral),
      mejorCalificacion,
      peorCalificacion,
      estudiantesPorDebajo60: await Nota.count({
        where: { calificacion: { [Op.lt]: 60 } },
      }),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
