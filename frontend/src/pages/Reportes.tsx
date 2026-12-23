import { useEffect, useState } from "react";
import ReportesChart from "../components/ReportesChart";
import { reportesService } from "../services/api";
import type { Estadisticas, ReporteGeneralItem } from "../types";
import "../style/Reportes.css";

function Reportes() {
  const [reporteGeneral, setReporteGeneral] = useState<ReporteGeneralItem[]>(
    [],
  );
  const [estadisticas, setEstadisticas] = useState<Estadisticas | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    Promise.all([
      reportesService.getReporteGeneral(),
      reportesService.getEstadisticas(),
    ])
      .then(([respGeneral, respEstadisticas]) => {
        if (!active) return;
        setReporteGeneral(respGeneral.data);
        setEstadisticas(respEstadisticas.data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError("Error al cargar reportes");
        console.error(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading)
    return (
      <div className="page-content">
        <p>Cargando reportes...</p>
      </div>
    );

  return (
    <div className="page-content">
      <h1>Reportes y Estadísticas</h1>

      {error && <div className="alert-error">{error}</div>}

      {/* Estadísticas Generales */}
      <div className="estadisticas-container">
        <h2>Estadísticas Generales</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Estudiantes</h3>
            <p className="stat-value">{estadisticas?.totalEstudiantes || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Total Notas</h3>
            <p className="stat-value">{estadisticas?.totalNotas || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Promedio General</h3>
            <p className="stat-value">{estadisticas?.promedioGeneral || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Mejor Calificación</h3>
            <p className="stat-value">{estadisticas?.mejorCalificacion || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Peor Calificación</h3>
            <p className="stat-value">{estadisticas?.peorCalificacion || 0}</p>
          </div>
          <div className="stat-card alert">
            <h3>Bajo Desempeño (&lt;60)</h3>
            <p className="stat-value">
              {estadisticas?.estudiantesPorDebajo60 || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Gráfico */}
      <div className="chart-container">
        <h2>Desempeño Académico</h2>
        <ReportesChart estudiantes={reporteGeneral} />
      </div>

      {/* Tabla de Desempeño */}
      <div className="tabla-desempenio">
        <h2>Desempeño por Estudiante</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Estudiante</th>
              <th>Identificación</th>
              <th>Año</th>
              <th>Trimestre</th>
              <th>Promedio</th>
              <th>Cantidad de Notas</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {reporteGeneral.map((est) => (
              <tr key={est.id}>
                <td>{est.nombre}</td>
                <td>{est.numeroIdentificacion}</td>
                <td>{est.anio}</td>
                <td>{est.trimestre}</td>
                <td>
                  <strong>{est.promedio}</strong>
                </td>
                <td>{est.cantidadNotas}</td>
                <td>
                  <span
                    className={
                      est.promedio < 60 ? "status-bajo" : "status-bien"
                    }
                  >
                    {est.promedio < 60 ? "Bajo Desempeño" : "Aprobado"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Reportes;
