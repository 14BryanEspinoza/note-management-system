import React, { useState, useEffect } from "react";
import { estudiantesService } from "../services/api";
import "../style/Form.css";

const MATERIAS = [
  "Programación I",
  "Programación II",
  "Desarrollo Web",
  "Bases de Datos",
];

function NotasForm({ onSubmit, notaEditar }) {
  const [formData, setFormData] = useState({
    estudianteId: "",
    materia: "",
    calificacion: "",
  });
  const [estudiantes, setEstudiantes] = useState([]);

  useEffect(() => {
    loadEstudiantes();
    if (notaEditar) {
      setFormData(notaEditar);
    }
  }, [notaEditar]);

  const loadEstudiantes = async () => {
    try {
      const response = await estudiantesService.getAll();
      setEstudiantes(response.data);
    } catch (err) {
      console.error("Error cargando estudiantes:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({
      estudianteId: "",
      materia: "",
      calificacion: "",
    });
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h2>{notaEditar ? "Editar Nota" : "Nueva Nota"}</h2>

      <select
        name="estudianteId"
        value={formData.estudianteId}
        onChange={handleChange}
        required
      >
        <option value="">Seleccionar Estudiante</option>
        {estudiantes.map((est) => (
          <option key={est.id} value={est.id}>
            {est.nombre} {est.apellido}
          </option>
        ))}
      </select>

      <select
        name="materia"
        value={formData.materia}
        onChange={handleChange}
        required
      >
        <option value="">Seleccionar Materia</option>
        {MATERIAS.map((mat) => (
          <option key={mat} value={mat}>
            {mat}
          </option>
        ))}
      </select>

      <input
        type="number"
        name="calificacion"
        placeholder="Calificación (0-100)"
        value={formData.calificacion}
        onChange={handleChange}
        min="0"
        max="100"
        step="0.01"
        required
      />

      <button type="submit" className="btn-submit">
        {notaEditar ? "Actualizar" : "Crear"}
      </button>
    </form>
  );
}

export default NotasForm;
