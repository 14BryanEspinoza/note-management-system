import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { getApiErrorMessage, reportesService } from "../services/api";
import type { Estadisticas } from "../types";
import "../style/PageContent.css";

const styles: Record<string, CSSProperties> = {
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "1.5rem",
    marginBottom: "3rem",
  },
  statCard: {
    background: "linear-gradient(135deg, #009dd5, #34aba1)",
    color: "white",
    padding: "2rem",
    borderRadius: "8px",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
    textAlign: "center",
  },
  statValue: {
    fontSize: "2rem",
    fontWeight: "bold",
  },
  actionsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "1.5rem",
  },
  actionCard: {
    backgroundColor: "white",
    padding: "2rem",
    borderRadius: "8px",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
    textAlign: "center",
    textDecoration: "none",
    color: "#1a1a1a",
    transition: "transform 0.3s",
    display: "block",
  },
};

function Dashboard() {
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

  return (
    <div className="page-content">
      <h1>Panel de Control</h1>

      {error && (
        <div className="alert-error" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => void loadEstadisticas(true)}
            disabled={loading}
          >
            Reintentar
          </button>
        </div>
      )}

      {loading ? (
        <p className="state-loading" role="status" aria-live="polite">
          Cargando estadísticas...
        </p>
      ) : stats ? (
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <h3>Total Estudiantes</h3>
            <p style={styles.statValue}>{stats.totalEstudiantes}</p>
          </div>
          <div style={styles.statCard}>
            <h3>Total Notas</h3>
            <p style={styles.statValue}>{stats.totalNotas}</p>
          </div>
          <div style={styles.statCard}>
            <h3>Promedio General</h3>
            <p style={styles.statValue}>{stats.promedioGeneral}</p>
          </div>
        </div>
      ) : null}

      <h2 style={{ color: "var(--primary)", marginBottom: "1.5rem" }}>
        Acceso Rápido
      </h2>
      <div style={styles.actionsGrid}>
        <Link to="/estudiantes" style={styles.actionCard}>
          <h3>Gestión de Estudiantes</h3>
          <p>Registrar, editar y eliminar estudiantes</p>
        </Link>
        <Link to="/notas" style={styles.actionCard}>
          <h3>Registro de Notas</h3>
          <p>Ingresar y gestionar calificaciones</p>
        </Link>
        <Link to="/reportes" style={styles.actionCard}>
          <h3>Reportes</h3>
          <p>Ver estadísticas y desempeño académico</p>
        </Link>
        <Link to="/contactos" style={styles.actionCard}>
          <h3>Mensajes de Contacto</h3>
          <p>Revisar y eliminar mensajes recibidos</p>
        </Link>
      </div>
    </div>
  );
}

export default Dashboard;
