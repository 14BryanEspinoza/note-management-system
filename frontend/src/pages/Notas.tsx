import { useCallback, useEffect, useState } from "react";
import ConfirmDialog from "../components/ConfirmDialog";
import Icon from "../components/Icon";
import NotasForm from "../components/NotasForm";
import NotasTable from "../components/NotasTable";
import { MATERIAS } from "../constants";
import usePageMeta from "../hooks/usePageMeta";
import {
  estudiantesService,
  getApiErrorMessage,
  notasService,
} from "../services/api";
import type { Estudiante, Nota, NotaPayload } from "../types";
import "../style/PageContent.css";

function Notas() {
  usePageMeta({
    title: "Notas",
    description:
      "Registra y gestiona calificaciones por estudiante y materia en el Sistema de Gestión Académica.",
    noIndex: true,
  });

  const [notas, setNotas] = useState<Nota[]>([]);
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [notaEditar, setNotaEditar] = useState<Nota | null>(null);
  const [formVersion, setFormVersion] = useState(0);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Nota | null>(null);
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

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    const target = pendingDelete;

    setActionError(null);
    setSuccess(null);
    setDeletingId(target.id);

    try {
      await notasService.delete(target.id);
      setSuccess("Nota eliminada correctamente.");
      if (notaEditar?.id === target.id) {
        setNotaEditar(null);
        setFormVersion((version) => version + 1);
      }
      await loadData(false);
    } catch (err: unknown) {
      setActionError(getApiErrorMessage(err, "No se pudo eliminar la nota."));
    } finally {
      setDeletingId(null);
      setPendingDelete(null);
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

  const pendingDeleteStudent = pendingDelete
    ? pendingDelete.Estudiante
      ? `${pendingDelete.Estudiante.nombre} ${pendingDelete.Estudiante.apellido}`
      : `Estudiante #${pendingDelete.estudianteId}`
    : "";

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <span className="eyebrow">Gestión académica</span>
          <h1>Gestión de Notas</h1>
          <p className="page-header__lead">
            Registra calificaciones por estudiante y materia, y consulta el
            listado con filtros.
          </p>
        </div>
      </div>

      {success && (
        <div className="alert alert--success" role="status" aria-live="polite">
          <Icon name="check" size={20} />
          <div className="alert__body">
            <p>{success}</p>
          </div>
        </div>
      )}

      {actionError && (
        <div className="alert alert--error" role="alert">
          <Icon name="alertCircle" size={20} />
          <div className="alert__body">
            <p>{actionError}</p>
          </div>
        </div>
      )}

      {loadError && (
        <div className="alert alert--error" role="alert">
          <Icon name="alertCircle" size={20} />
          <div className="alert__body">
            <p>{loadError}</p>
            <div className="alert__actions">
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => void loadData(true)}
              >
                Reintentar
              </button>
            </div>
          </div>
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

      {!loading && notas.length > 0 && (
        <p className="results-count" role="status" aria-live="polite">
          Mostrando {filteredNotas.length} de {notas.length} notas.
        </p>
      )}

      {loading ? (
        <div className="state" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <p>Cargando notas...</p>
        </div>
      ) : notas.length === 0 ? (
        <div className="state">
          <div className="state__icon" aria-hidden="true">
            <Icon name="notes" size={26} />
          </div>
          <p className="state__title">Aún no hay notas registradas</p>
          <p>Completa el formulario para registrar la primera calificación.</p>
        </div>
      ) : filteredNotas.length === 0 ? (
        <div className="state">
          <div className="state__icon" aria-hidden="true">
            <Icon name="search" size={26} />
          </div>
          <p className="state__title">
            No se encontraron notas con los filtros aplicados
          </p>
          <p>Ajusta el estudiante o la materia para ver más resultados.</p>
        </div>
      ) : (
        <NotasTable
          notas={filteredNotas}
          onEdit={handleEdit}
          onDelete={(nota) => setPendingDelete(nota)}
          deletingId={deletingId}
        />
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Eliminar nota"
        message={
          pendingDelete
            ? `¿Está seguro de eliminar la nota de ${pendingDeleteStudent} en ${pendingDelete.materia}? Esta acción no se puede deshacer.`
            : ""
        }
        confirmLabel="Eliminar nota"
        loadingLabel="Eliminando..."
        loading={deletingId !== null}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => {
          if (deletingId === null) setPendingDelete(null);
        }}
      />
    </div>
  );
}

export default Notas;
