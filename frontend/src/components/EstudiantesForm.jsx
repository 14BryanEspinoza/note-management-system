import React, { useState, useEffect } from "react";
import "../style/Form.css";

function EstudiantesForm({ onSubmit, estudianteEditar }) {
  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    numeroIdentificacion: "",
    grado: "",
    correo: "",
  });

  useEffect(() => {
    if (estudianteEditar) {
      setFormData(estudianteEditar);
    }
  }, [estudianteEditar]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({
      nombre: "",
      apellido: "",
      numeroIdentificacion: "",
      grado: "",
      correo: "",
    });
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h2>{estudianteEditar ? "Editar Estudiante" : "Nuevo Estudiante"}</h2>

      <input
        type="text"
        name="nombre"
        placeholder="Nombre"
        value={formData.nombre}
        onChange={handleChange}
        required
      />

      <input
        type="text"
        name="apellido"
        placeholder="Apellido"
        value={formData.apellido}
        onChange={handleChange}
        required
      />

      <input
        type="text"
        name="numeroIdentificacion"
        placeholder="Número de Identificación"
        value={formData.numeroIdentificacion}
        onChange={handleChange}
        required
      />

      <input
        type="text"
        name="grado"
        placeholder="Grado"
        value={formData.grado}
        onChange={handleChange}
        required
      />

      <input
        type="email"
        name="correo"
        placeholder="Correo"
        value={formData.correo}
        onChange={handleChange}
      />

      <button type="submit" className="btn-submit">
        {estudianteEditar ? "Actualizar" : "Crear"}
      </button>
    </form>
  );
}

export default EstudiantesForm;
