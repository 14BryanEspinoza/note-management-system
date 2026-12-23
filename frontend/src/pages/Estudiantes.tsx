import { useCallback, useEffect, useState } from "react";
import ConfirmDialog from "../components/ConfirmDialog";
import EstudiantesForm from "../components/EstudiantesForm";
import EstudiantesTable from "../components/EstudiantesTable";
import Icon from "../components/Icon";
import { ANIOS, TRIMESTRES } from "../constants";
import usePageMeta from "../hooks/usePageMeta";
import { estudiantesService, getApiErrorMessage } from "../services/api";
import type { Estudiante, EstudiantePayload } from "../types";
import "../style/PageContent.css";

function Estudiantes() {
  usePageMeta({
    title: "Estudiantes",
    description:
      "Registra, busca y actualiza estudiantes del Sistema de Gestión Académica.",
    noIndex: true,
  });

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
  const [pendingDelete, setPendingDelete] = useState<Estudiante | null>(null);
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

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    const target = pendingDelete;

    setFormError(null);
    setSuccess(null);
    setDeletingId(target.id);

    try {
      await estudiantesService.delete(target.id);
      setSuccess("Estudiante eliminado correctamente.");
      if (estudianteEditar?.id === target.id) {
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
      setPendingDelete(null);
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

  const pendingDeleteName = pendingDelete
    ? `${pendingDelete.nombre} ${pendingDelete.apellido}`
    : "";

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <span className="eyebrow">Gestión académica</span>
          <h1>Gestión de Estudiantes</h1>
          <p className="page-header__lead">
            Registra estudiantes, filtra el listado y actualiza su información
            académica.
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

      {loadError && (
        <div className="alert alert--error" role="alert">
          <Icon name="alertCircle" size={20} />
          <div className="alert__body">
            <p>{loadError}</p>
            <div className="alert__actions">
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => void loadEstudiantes(true)}
              >
                Reintentar
              </button>
            </div>
          </div>
        </div>
      )}

      {formError && (
        <div className="alert alert--error" role="alert">
          <Icon name="alertCircle" size={20} />
          <div className="alert__body">
            <p>{formError}</p>
          </div>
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

      {!loading && estudiantes.length > 0 && (
        <p className="results-count" role="status" aria-live="polite">
          Mostrando {filteredEstudiantes.length} de {estudiantes.length}{" "}
          estudiantes.
        </p>
      )}

      {loading ? (
        <div className="state" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <p>Cargando estudiantes...</p>
        </div>
      ) : estudiantes.length === 0 ? (
        <div className="state">
          <div className="state__icon" aria-hidden="true">
            <Icon name="students" size={26} />
          </div>
          <p className="state__title">Aún no hay estudiantes registrados</p>
          <p>
            Completa el formulario para crear el primer estudiante del sistema.
          </p>
        </div>
      ) : filteredEstudiantes.length === 0 ? (
        <div className="state">
          <div className="state__icon" aria-hidden="true">
            <Icon name="search" size={26} />
          </div>
          <p className="state__title">
            No se encontraron estudiantes con los filtros aplicados
          </p>
          <p>Ajusta la búsqueda o limpia los filtros para ver todos.</p>
        </div>
      ) : (
        <EstudiantesTable
          estudiantes={filteredEstudiantes}
          onEdit={handleEdit}
          onDelete={(estudiante) => setPendingDelete(estudiante)}
          deletingId={deletingId}
        />
      )}

      <EstudiantesForm
        key={`${estudianteEditar?.id ?? "new"}-${formVersion}`}
        onSubmit={handleSubmit}
        estudianteEditar={estudianteEditar}
        onCancel={handleCancelEdit}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Eliminar estudiante"
        message={
          pendingDelete
            ? `¿Está seguro de eliminar a ${pendingDeleteName}? Esta acción no se puede deshacer.`
            : ""
        }
        confirmLabel="Eliminar estudiante"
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

export default Estudiantes;
