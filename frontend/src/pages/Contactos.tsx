import { useCallback, useEffect, useState } from "react";
import ConfirmDialog from "../components/ConfirmDialog";
import Icon from "../components/Icon";
import usePageMeta from "../hooks/usePageMeta";
import { contactosService, getApiErrorMessage } from "../services/api";
import type { Contacto } from "../types";
import "../style/PageContent.css";
import "../style/Table.css";

const formatFecha = (value: string): string => {
  const fecha = new Date(value);
  if (Number.isNaN(fecha.getTime())) return "Fecha no disponible";
  return fecha.toLocaleString("es-NI", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

function Contactos() {
  usePageMeta({
    title: "Mensajes de contacto",
    description:
      "Revisa y gestiona los mensajes recibidos desde el formulario de contacto.",
    noIndex: true,
  });

  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Contacto | null>(null);

  useEffect(() => {
    let active = true;

    contactosService
      .getAll()
      .then(({ data }) => {
        if (!active) return;
        setContactos(data);
        setLoadError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(
          getApiErrorMessage(
            err,
            "No se pudieron cargar los mensajes de contacto.",
          ),
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const loadContactos = useCallback(async (showLoading: boolean) => {
    if (showLoading) setLoading(true);
    try {
      const { data } = await contactosService.getAll();
      setContactos(data);
      setLoadError(null);
    } catch (err: unknown) {
      setLoadError(
        getApiErrorMessage(
          err,
          "No se pudieron cargar los mensajes de contacto.",
        ),
      );
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    const target = pendingDelete;

    setActionError(null);
    setSuccess(null);
    setDeletingId(target.id);

    try {
      await contactosService.delete(target.id);
      setSuccess("Mensaje de contacto eliminado correctamente.");
      await loadContactos(false);
    } catch (err: unknown) {
      setActionError(
        getApiErrorMessage(err, "No se pudo eliminar el mensaje de contacto."),
      );
    } finally {
      setDeletingId(null);
      setPendingDelete(null);
    }
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <span className="eyebrow">Comunicación</span>
          <h1>Mensajes de Contacto</h1>
          <p className="page-header__lead">
            Revisa las consultas enviadas desde el formulario público y elimina
            los mensajes atendidos.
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
                onClick={() => void loadContactos(true)}
              >
                Reintentar
              </button>
            </div>
          </div>
        </div>
      )}

      {!loading && contactos.length > 0 && (
        <p className="results-count" role="status" aria-live="polite">
          {contactos.length}{" "}
          {contactos.length === 1 ? "mensaje recibido" : "mensajes recibidos"}.
        </p>
      )}

      {loading ? (
        <div className="state" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <p>Cargando mensajes de contacto...</p>
        </div>
      ) : contactos.length === 0 ? (
        <div className="state">
          <div className="state__icon" aria-hidden="true">
            <Icon name="inbox" size={26} />
          </div>
          <p className="state__title">
            No hay mensajes de contacto registrados
          </p>
          <p>
            Cuando alguien envíe el formulario público, el mensaje aparecerá
            aquí.
          </p>
        </div>
      ) : (
        <ul className="contacto-list">
          {contactos.map((contacto) => (
            <li key={contacto.id} className="contacto-card">
              <div className="contacto-card-header">
                <h2>{contacto.asunto}</h2>
                <time className="contacto-date" dateTime={contacto.createdAt}>
                  {formatFecha(contacto.createdAt)}
                </time>
              </div>
              <p className="contacto-meta">
                <strong>De:</strong> {contacto.nombre} ({contacto.correo})
              </p>
              <p className="contacto-mensaje">{contacto.mensaje}</p>
              <button
                type="button"
                className="btn btn--danger btn--sm"
                onClick={() => setPendingDelete(contacto)}
                disabled={deletingId === contacto.id}
                aria-label={`Eliminar mensaje de ${contacto.nombre} con asunto ${contacto.asunto}`}
              >
                <Icon name="trash" size={14} />
                {deletingId === contacto.id
                  ? "Eliminando..."
                  : "Eliminar mensaje"}
              </button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Eliminar mensaje de contacto"
        message={
          pendingDelete
            ? `¿Está seguro de eliminar el mensaje de ${pendingDelete.nombre} con asunto "${pendingDelete.asunto}"? Esta acción no se puede deshacer.`
            : ""
        }
        confirmLabel="Eliminar mensaje"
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

export default Contactos;
