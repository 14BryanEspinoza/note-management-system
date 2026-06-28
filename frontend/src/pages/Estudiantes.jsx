import React, { useEffect, useState } from "react";
import EstudiantesForm from "../components/EstudiantesForm";
import EstudiantesTable from "../components/EstudiantesTable";
import { estudiantesService } from "../services/api";
import "../style/PageContent.css";

function Estudiantes() {
  const [estudiantes, setEstudiantes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [estudianteEditar, setEstudianteEditar] = useState(null);

  // Cargar estudiantes
  useEffect(() => {
    loadEstudiantes();
  }, []);

  const loadEstudiantes = async () => {
    try {
      setLoading(true);
      const response = await estudiantesService.getAll();
      setEstudiantes(response.data);
      setError(null);
    } catch (err) {
      setError("Error al cargar estudiantes");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Crear o actualizar
  const handleSubmit = async (formData) => {
    try {
      if (estudianteEditar) {
        await estudiantesService.update(estudianteEditar.id, formData);
      } else {
        await estudiantesService.create(formData);
      }
      loadEstudiantes();
      setEstudianteEditar(null);
    } catch (err) {
      setError("Error al guardar estudiante");
      console.error(err);
    }
  };

  // Eliminar
  const handleDelete = async (id) => {
    if (window.confirm("¿Está seguro de eliminar este estudiante?")) {
      try {
        await estudiantesService.delete(id);
        loadEstudiantes();
      } catch (err) {
        setError("Error al eliminar estudiante");
        console.error(err);
      }
    }
  };

  return (
    <div className="page-content">
      <h1>Gestión de Estudiantes</h1>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <p>Cargando...</p>
      ) : (
        <EstudiantesTable
          estudiantes={estudiantes}
          onEdit={setEstudianteEditar}
          onDelete={handleDelete}
        />
      )}

      <EstudiantesForm
        onSubmit={handleSubmit}
        estudianteEditar={estudianteEditar}
      />
    </div>
  );
}

export default Estudiantes;
