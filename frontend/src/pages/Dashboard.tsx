import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { useAuth } from "../context/AuthContext";
import usePageMeta from "../hooks/usePageMeta";
import { getApiErrorMessage, reportesService } from "../services/api";
import type { Estadisticas } from "../types";
import "../style/Dashboard.css";
import "../style/PageContent.css";

function Dashboard() {
  usePageMeta({
    title: "Panel de control",
    description:
      "Resumen general de estudiantes, notas y promedio académico en el Sistema de Gestión Académica.",
    noIndex: true,
  });

  const { usuario } = useAuth();
  const [stats, setStats] = useState<Estadisticas | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    reportesService
      .getEstadisticas()
      .then(({ data }) => {
        if (!active) return;
        setStats(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          getApiErrorMessage(err, "No se pudieron cargar las estadísticas."),
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const loadEstadisticas = useCallback(async (showLoading: boolean) => {
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const { data } = await reportesService.getEstadisticas();
      setStats(data);
    } catch (err: unknown) {
      setError(
        getApiErrorMessage(err, "No se pudieron cargar las estadísticas."),
      );
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  const displayStats = stats
    ? {
        estudiantes: String(stats.totalEstudiantes),
        notas: String(stats.totalNotas),
        promedio: String(stats.promedioGeneral),
      }
    : loading
      ? { estudiantes: "—", notas: "—", promedio: "—" }
      : null;

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <span className="eyebrow">Panel</span>
          <h1>Panel de Control</h1>
          <p className="page-header__lead">
            {usuario
              ? `Hola, ${usuario.nombre}. Este es el resumen actual del sistema académico.`
              : "Este es el resumen actual del sistema académico."}
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert--error" role="alert">
          <Icon name="alertCircle" size={20} />
          <div className="alert__body">
            <p>{error}</p>
            <div className="alert__actions">
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => void loadEstadisticas(true)}
                disabled={loading}
              >
                Reintentar
              </button>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <p className="sr-only" role="status" aria-live="polite">
          Cargando estadísticas...
        </p>
      )}

      {displayStats ? (
        <section aria-labelledby="dashboard-stats-title" aria-busy={loading}>
          <h2 id="dashboard-stats-title" className="sr-only">
            Estadísticas generales
          </h2>
          <div className="dashboard-stats">
            <article className="dashboard-stat">
              <div className="dashboard-stat__icon" aria-hidden="true">
                <Icon name="students" size={22} />
              </div>
              <h3 className="dashboard-stat__label">Total estudiantes</h3>
              <p className="dashboard-stat__value">
                {displayStats.estudiantes}
              </p>
              <p className="dashboard-stat__hint">
                Estudiantes registrados en el sistema
              </p>
            </article>
            <article className="dashboard-stat">
              <div className="dashboard-stat__icon" aria-hidden="true">
                <Icon name="notes" size={22} />
              </div>
              <h3 className="dashboard-stat__label">Total notas</h3>
              <p className="dashboard-stat__value">{displayStats.notas}</p>
              <p className="dashboard-stat__hint">Calificaciones ingresadas</p>
            </article>
            <article className="dashboard-stat">
              <div className="dashboard-stat__icon" aria-hidden="true">
                <Icon name="reports" size={22} />
              </div>
              <h3 className="dashboard-stat__label">Promedio general</h3>
              <p className="dashboard-stat__value">{displayStats.promedio}</p>
              <p className="dashboard-stat__hint">
                Promedio de todas las notas registradas
              </p>
            </article>
          </div>
        </section>
      ) : (
        <div className="state">
          <p>No hay estadísticas disponibles por el momento.</p>
        </div>
      )}

      <section aria-labelledby="quick-actions-title">
        <h2 id="quick-actions-title" className="dashboard-section-title">
          Acceso Rápido
        </h2>
        <div className="quick-actions">
          <Link to="/estudiantes" className="action-card">
            <div className="action-card__top">
              <span className="action-card__icon" aria-hidden="true">
                <Icon name="students" size={22} />
              </span>
              <Icon
                name="arrowRight"
                size={20}
                className="action-card__arrow"
              />
            </div>
            <h3>Gestión de Estudiantes</h3>
            <p>Registrar, editar, buscar y eliminar estudiantes.</p>
          </Link>
          <Link to="/notas" className="action-card">
            <div className="action-card__top">
              <span className="action-card__icon" aria-hidden="true">
                <Icon name="notes" size={22} />
              </span>
              <Icon
                name="arrowRight"
                size={20}
                className="action-card__arrow"
              />
            </div>
            <h3>Registro de Notas</h3>
            <p>Ingresar y gestionar calificaciones por materia.</p>
          </Link>
          <Link to="/reportes" className="action-card">
            <div className="action-card__top">
              <span className="action-card__icon" aria-hidden="true">
                <Icon name="reports" size={22} />
              </span>
              <Icon
                name="arrowRight"
                size={20}
                className="action-card__arrow"
              />
            </div>
            <h3>Reportes</h3>
            <p>Ver estadísticas, exportar CSV e imprimir reportes.</p>
          </Link>
          <Link to="/contactos" className="action-card">
            <div className="action-card__top">
              <span className="action-card__icon" aria-hidden="true">
                <Icon name="inbox" size={22} />
              </span>
              <Icon
                name="arrowRight"
                size={20}
                className="action-card__arrow"
              />
            </div>
            <h3>Mensajes de Contacto</h3>
            <p>Revisar y eliminar mensajes recibidos.</p>
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
