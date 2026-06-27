const Nota = require("../models/Nota");
const Estudiante = require("../models/Estudiante");

// Obtener todas las notas
exports.getAll = async (req, res) => {
  try {
    const notas = await Nota.findAll({ include: Estudiante });
    res.json(notas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener notas de un estudiante
exports.getByEstudiante = async (req, res) => {
  try {
    const notas = await Nota.findAll({
      where: { estudianteId: req.params.id },
      include: Estudiante,
    });
    res.json(notas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Crear nota
exports.create = async (req, res) => {
  try {
    const { estudianteId, materia, calificacion } = req.body;
    const nota = await Nota.create({
      estudianteId,
      materia,
      calificacion,
    });
    res.status(201).json(nota);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Actualizar nota
exports.update = async (req, res) => {
  try {
    const nota = await Nota.findByPk(req.params.id);
    if (!nota) return res.status(404).json({ error: "Nota no encontrada" });

    await nota.update(req.body);
    res.json(nota);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Eliminar nota
exports.delete = async (req, res) => {
  try {
    const nota = await Nota.findByPk(req.params.id);
    if (!nota) return res.status(404).json({ error: "Nota no encontrada" });

    await nota.destroy();
    res.json({ message: "Nota eliminada correctamente" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
