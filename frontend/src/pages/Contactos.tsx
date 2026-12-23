import { useCallback, useEffect, useState } from "react";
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
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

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

  const handleDelete = async (id: number) => {
    if (!window.confirm("¿Está seguro de eliminar este mensaje de contacto?")) {
      return;
    }

    setActionError(null);
    setSuccess(null);
    setDeletingId(id);

    try {
      await contactosService.delete(id);
      setSuccess("Mensaje de contacto eliminado correctamente.");
      await loadContactos(false);
    } catch (err: unknown) {
      setActionError(
        getApiErrorMessage(err, "No se pudo eliminar el mensaje de contacto."),
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="page-content">
      <h1>Mensajes de Contacto</h1>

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
            onClick={() => void loadContactos(true)}
          >
            Reintentar
          </button>
        </div>
      )}

      {loading ? (
        <p className="state-loading" role="status" aria-live="polite">
          Cargando mensajes de contacto...
        </p>
      ) : contactos.length === 0 ? (
        <p className="state-empty">No hay mensajes de contacto registrados.</p>
      ) : (
        <ul className="contacto-list">
          {contactos.map((contacto) => (
            <li key={contacto.id} className="contacto-card">
              <div className="contacto-card-header">
                <h2>{contacto.asunto}</h2>
                <span>{formatFecha(contacto.createdAt)}</span>
              </div>
              <p className="contacto-meta">
                <strong>De:</strong> {contacto.nombre} ({contacto.correo})
              </p>
              <p className="contacto-mensaje">{contacto.mensaje}</p>
              <button
                type="button"
                className="btn-delete"
                onClick={() => void handleDelete(contacto.id)}
                disabled={deletingId === contacto.id}
                aria-label={`Eliminar mensaje de ${contacto.nombre} con asunto ${contacto.asunto}`}
              >
                {deletingId === contacto.id
                  ? "Eliminando..."
                  : "Eliminar mensaje"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Contactos;
