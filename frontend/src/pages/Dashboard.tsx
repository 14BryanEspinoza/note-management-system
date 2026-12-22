import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { reportesService } from "../services/api";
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

  useEffect(() => {
    let active = true;

    reportesService
      .getEstadisticas()
      .then(({ data }) => {
        if (active) setStats(data);
      })
      .catch((err: unknown) => {
        console.error("Error al cargar estadísticas:", err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="page-content">
      <h1>Panel de Control</h1>

      {loading ? (
        <p>Cargando estadísticas...</p>
      ) : (
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <h3>Total Estudiantes</h3>
            <p style={styles.statValue}>{stats?.totalEstudiantes || 0}</p>
          </div>
          <div style={styles.statCard}>
            <h3>Total Notas</h3>
            <p style={styles.statValue}>{stats?.totalNotas || 0}</p>
          </div>
          <div style={styles.statCard}>
            <h3>Promedio General</h3>
            <p style={styles.statValue}>{stats?.promedioGeneral || 0}</p>
          </div>
        </div>
      )}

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
      </div>
    </div>
  );
}

export default Dashboard;
