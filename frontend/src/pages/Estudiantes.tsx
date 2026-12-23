import { useCallback, useEffect, useState } from "react";
import EstudiantesForm from "../components/EstudiantesForm";
import EstudiantesTable from "../components/EstudiantesTable";
import { ANIOS, TRIMESTRES } from "../constants";
import { estudiantesService, getApiErrorMessage } from "../services/api";
import type { Estudiante, EstudiantePayload } from "../types";
import "../style/PageContent.css";

function Estudiantes() {
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [estudianteEditar, setEstudianteEditar] = useState<Estudiante | null>(
    null,
  );
  const [formVersion, setFormVersion] = useState(0);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [filtroAnio, setFiltroAnio] = useState("");
  const [filtroTrimestre, setFiltroTrimestre] = useState("");

  useEffect(() => {
    let active = true;

    estudiantesService
      .getAll()
      .then(({ data }) => {
        if (!active) return;
        setEstudiantes(data);
        setLoadError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(
          getApiErrorMessage(err, "No se pudieron cargar los estudiantes."),
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const loadEstudiantes = useCallback(async (showLoading: boolean) => {
    if (showLoading) setLoading(true);
    try {
      const { data } = await estudiantesService.getAll();
      setEstudiantes(data);
      setLoadError(null);
    } catch (err: unknown) {
      setLoadError(
        getApiErrorMessage(err, "No se pudieron cargar los estudiantes."),
      );
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  const handleSubmit = async (payload: EstudiantePayload) => {
    setFormError(null);
    setSuccess(null);

    try {
      if (estudianteEditar) {
        await estudiantesService.update(estudianteEditar.id, payload);
        setSuccess("Estudiante actualizado correctamente.");
      } else {
        await estudiantesService.create(payload);
        setSuccess("Estudiante creado correctamente.");
      }
    } catch (err: unknown) {
      setFormError(
        getApiErrorMessage(err, "No se pudo guardar el estudiante."),
      );
      throw err;
    }

    setEstudianteEditar(null);
    setFormVersion((version) => version + 1);
    await loadEstudiantes(false);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("¿Está seguro de eliminar este estudiante?")) {
      return;
    }

    setFormError(null);
    setSuccess(null);
    setDeletingId(id);

    try {
      await estudiantesService.delete(id);
      setSuccess("Estudiante eliminado correctamente.");
      if (estudianteEditar?.id === id) {
        setEstudianteEditar(null);
        setFormVersion((version) => version + 1);
      }
      await loadEstudiantes(false);
    } catch (err: unknown) {
      setFormError(
        getApiErrorMessage(err, "No se pudo eliminar el estudiante."),
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleEdit = (estudiante: Estudiante) => {
    setEstudianteEditar(estudiante);
    setFormError(null);
    setSuccess(null);
  };

  const handleCancelEdit = () => {
    setEstudianteEditar(null);
    setFormError(null);
    setFormVersion((version) => version + 1);
  };

  const query = search.trim().toLowerCase();
  const filteredEstudiantes = estudiantes.filter((est) => {
    const matchesSearch =
      !query ||
      [
        est.nombre,
        est.apellido,
        `${est.nombre} ${est.apellido}`,
        est.numeroIdentificacion,
        est.correo ?? "",
        String(est.anio),
        String(est.trimestre),
      ].some((value) => value.toLowerCase().includes(query));
    const matchesAnio = !filtroAnio || String(est.anio) === filtroAnio;
    const matchesTrimestre =
      !filtroTrimestre || String(est.trimestre) === filtroTrimestre;

    return matchesSearch && matchesAnio && matchesTrimestre;
  });

  return (
    <div className="page-content">
      <h1>Gestión de Estudiantes</h1>

      {success && (
        <div className="alert-success" role="status" aria-live="polite">
          {success}
        </div>
      )}

      {loadError && (
        <div className="alert-error" role="alert">
          <p>{loadError}</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => void loadEstudiantes(true)}
          >
            Reintentar
          </button>
        </div>
      )}

      {formError && (
        <div className="alert-error" role="alert">
          {formError}
        </div>
      )}

      {!loading && estudiantes.length > 0 && (
        <div className="filter-bar">
          <div className="filter-field">
            <label htmlFor="estudiantes-buscar">Buscar</label>
            <input
              id="estudiantes-buscar"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Nombre, apellido, identificación o correo"
            />
          </div>

          <div className="filter-field">
            <label htmlFor="estudiantes-filtro-anio">Año</label>
            <select
              id="estudiantes-filtro-anio"
              value={filtroAnio}
              onChange={(event) => setFiltroAnio(event.target.value)}
            >
              <option value="">Todos</option>
              {ANIOS.map((anio) => (
                <option key={anio} value={anio}>
                  {anio}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="estudiantes-filtro-trimestre">Trimestre</label>
            <select
              id="estudiantes-filtro-trimestre"
              value={filtroTrimestre}
              onChange={(event) => setFiltroTrimestre(event.target.value)}
            >
              <option value="">Todos</option>
              {TRIMESTRES.map((trimestre) => (
                <option key={trimestre} value={trimestre}>
                  {trimestre}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {loading ? (
        <p className="state-loading" role="status" aria-live="polite">
          Cargando estudiantes...
        </p>
      ) : estudiantes.length === 0 ? (
        <p className="state-empty">
          No hay estudiantes registrados. Complete el formulario para crear el
          primero.
        </p>
      ) : filteredEstudiantes.length === 0 ? (
        <p className="state-empty">
          No se encontraron estudiantes con los filtros aplicados.
        </p>
      ) : (
        <EstudiantesTable
          estudiantes={filteredEstudiantes}
          onEdit={handleEdit}
          onDelete={(id) => void handleDelete(id)}
          deletingId={deletingId}
        />
      )}

      <EstudiantesForm
        key={`${estudianteEditar?.id ?? "new"}-${formVersion}`}
        onSubmit={handleSubmit}
        estudianteEditar={estudianteEditar}
        onCancel={handleCancelEdit}
      />
    </div>
  );
}

export default Estudiantes;
