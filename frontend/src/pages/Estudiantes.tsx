import { useCallback, useEffect, useState } from "react";
import EstudiantesForm from "../components/EstudiantesForm";
import EstudiantesTable from "../components/EstudiantesTable";
import { estudiantesService } from "../services/api";
import type { Estudiante, EstudiantePayload } from "../types";
import "../style/PageContent.css";

function Estudiantes() {
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [estudianteEditar, setEstudianteEditar] = useState<Estudiante | null>(
    null,
  );

  const loadEstudiantes = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await estudiantesService.getAll();
      setEstudiantes(data);
      setError(null);
    } catch (err) {
      setError("Error al cargar estudiantes");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    estudiantesService
      .getAll()
      .then(({ data }) => {
        if (!active) return;
        setEstudiantes(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError("Error al cargar estudiantes");
        console.error(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (formData: EstudiantePayload) => {
    try {
      if (estudianteEditar) {
        await estudiantesService.update(estudianteEditar.id, formData);
      } else {
        await estudiantesService.create(formData);
      }
      await loadEstudiantes();
      setEstudianteEditar(null);
    } catch (err) {
      setError("Error al guardar estudiante");
      console.error(err);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("¿Está seguro de eliminar este estudiante?")) {
      try {
        await estudiantesService.delete(id);
        await loadEstudiantes();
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
        key={estudianteEditar?.id ?? "new"}
        onSubmit={handleSubmit}
        estudianteEditar={estudianteEditar}
      />
    </div>
  );
}

export default Estudiantes;
