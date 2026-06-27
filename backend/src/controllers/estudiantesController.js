const Estudiante = require("../models/Estudiante");

// Obtener todos los estudiantes
exports.getAll = async (req, res) => {
  try {
    const estudiantes = await Estudiante.findAll();
    res.json(estudiantes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener estudiante por ID
exports.getById = async (req, res) => {
  try {
    const estudiante = await Estudiante.findByPk(req.params.id);
    if (!estudiante)
      return res.status(404).json({ error: "Estudiante no encontrado" });
    res.json(estudiante);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Crear estudiante
exports.create = async (req, res) => {
  try {
    const { nombre, apellido, numeroIdentificacion, grado, correo } = req.body;
    const estudiante = await Estudiante.create({
      nombre,
      apellido,
      numeroIdentificacion,
      grado,
      correo,
    });
    res.status(201).json(estudiante);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Actualizar estudiante
exports.update = async (req, res) => {
  try {
    const estudiante = await Estudiante.findByPk(req.params.id);
    if (!estudiante)
      return res.status(404).json({ error: "Estudiante no encontrado" });

    await estudiante.update(req.body);
    res.json(estudiante);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Eliminar estudiante
exports.delete = async (req, res) => {
  try {
    const estudiante = await Estudiante.findByPk(req.params.id);
    if (!estudiante)
      return res.status(404).json({ error: "Estudiante no encontrado" });

    await estudiante.destroy();
    res.json({ message: "Estudiante eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
