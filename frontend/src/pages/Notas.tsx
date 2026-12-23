import { useCallback, useEffect, useState } from "react";
import NotasForm from "../components/NotasForm";
import NotasTable from "../components/NotasTable";
import { MATERIAS } from "../constants";
import {
  estudiantesService,
  getApiErrorMessage,
  notasService,
} from "../services/api";
import type { Estudiante, Nota, NotaPayload } from "../types";
import "../style/PageContent.css";

function Notas() {
  const [notas, setNotas] = useState<Nota[]>([]);
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [notaEditar, setNotaEditar] = useState<Nota | null>(null);
  const [formVersion, setFormVersion] = useState(0);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [filtroEstudiante, setFiltroEstudiante] = useState("");
  const [filtroMateria, setFiltroMateria] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([notasService.getAll(), estudiantesService.getAll()])
      .then(([respNotas, respEstudiantes]) => {
        if (!active) return;
        setNotas(respNotas.data);
        setEstudiantes(respEstudiantes.data);
        setLoadError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(
          getApiErrorMessage(err, "No se pudieron cargar las notas."),
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const loadData = useCallback(async (showLoading: boolean) => {
    if (showLoading) setLoading(true);
    try {
      const [respNotas, respEstudiantes] = await Promise.all([
        notasService.getAll(),
        estudiantesService.getAll(),
      ]);
      setNotas(respNotas.data);
      setEstudiantes(respEstudiantes.data);
      setLoadError(null);
    } catch (err: unknown) {
      setLoadError(getApiErrorMessage(err, "No se pudieron cargar las notas."));
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  const handleSubmit = async (payload: NotaPayload) => {
    setActionError(null);
    setSuccess(null);

    try {
      if (notaEditar) {
        await notasService.update(notaEditar.id, payload);
        setSuccess("Nota actualizada correctamente.");
      } else {
        await notasService.create(payload);
        setSuccess("Nota creada correctamente.");
      }
    } catch (err: unknown) {
      setActionError(getApiErrorMessage(err, "No se pudo guardar la nota."));
      throw err;
    }

    setNotaEditar(null);
    setFormVersion((version) => version + 1);
    await loadData(false);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("¿Está seguro de eliminar esta nota?")) {
      return;
    }

    setActionError(null);
    setSuccess(null);
    setDeletingId(id);

    try {
      await notasService.delete(id);
      setSuccess("Nota eliminada correctamente.");
      if (notaEditar?.id === id) {
        setNotaEditar(null);
        setFormVersion((version) => version + 1);
      }
      await loadData(false);
    } catch (err: unknown) {
      setActionError(getApiErrorMessage(err, "No se pudo eliminar la nota."));
    } finally {
      setDeletingId(null);
    }
  };

  const handleEdit = (nota: Nota) => {
    setNotaEditar(nota);
    setActionError(null);
    setSuccess(null);
  };

  const handleCancelEdit = () => {
    setNotaEditar(null);
    setActionError(null);
    setFormVersion((version) => version + 1);
  };

  const materiasDisponibles = Array.from(
    new Set([...MATERIAS, ...notas.map((nota) => nota.materia)]),
  ).sort((a, b) => a.localeCompare(b, "es"));

  const filteredNotas = notas.filter((nota) => {
    const matchesEstudiante =
      !filtroEstudiante || String(nota.estudianteId) === filtroEstudiante;
    const matchesMateria = !filtroMateria || nota.materia === filtroMateria;
    return matchesEstudiante && matchesMateria;
  });

  return (
    <div className="page-content">
      <h1>Gestión de Notas</h1>

      {success && (
        <div className="alert-success" role="status" aria-live="polite">
          {success}
        </div>
      )}

      {actionError && (
        <div className="alert-error" role="alert">
          {actionError}
        </div>
      )}

      {loadError && (
        <div className="alert-error" role="alert">
          <p>{loadError}</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => void loadData(true)}
          >
            Reintentar
          </button>
        </div>
      )}

      <NotasForm
        key={`${notaEditar?.id ?? "new"}-${formVersion}`}
        onSubmit={handleSubmit}
        estudiantes={estudiantes}
        notaEditar={notaEditar}
        onCancel={handleCancelEdit}
      />

      {!loading && notas.length > 0 && (
        <div className="filter-bar">
          <div className="filter-field">
            <label htmlFor="notas-filtro-estudiante">Estudiante</label>
            <select
              id="notas-filtro-estudiante"
              value={filtroEstudiante}
              onChange={(event) => setFiltroEstudiante(event.target.value)}
            >
              <option value="">Todos los estudiantes</option>
              {estudiantes.map((est) => (
                <option key={est.id} value={est.id}>
                  {est.nombre} {est.apellido}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="notas-filtro-materia">Materia</label>
            <select
              id="notas-filtro-materia"
              value={filtroMateria}
              onChange={(event) => setFiltroMateria(event.target.value)}
            >
              <option value="">Todas las materias</option>
              {materiasDisponibles.map((materia) => (
                <option key={materia} value={materia}>
                  {materia}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {loading ? (
        <p className="state-loading" role="status" aria-live="polite">
          Cargando notas...
        </p>
      ) : notas.length === 0 ? (
        <p className="state-empty">
          No hay notas registradas. Complete el formulario para registrar la
          primera.
        </p>
      ) : filteredNotas.length === 0 ? (
        <p className="state-empty">
          No se encontraron notas con los filtros aplicados.
        </p>
      ) : (
        <NotasTable
          notas={filteredNotas}
          onEdit={handleEdit}
          onDelete={(id) => void handleDelete(id)}
          deletingId={deletingId}
        />
      )}
    </div>
  );
}

export default Notas;
