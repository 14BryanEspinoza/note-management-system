import { useCallback, useEffect, useState } from "react";
import ReportesChart from "../components/ReportesChart";
import { getApiErrorMessage, reportesService } from "../services/api";
import type { Estadisticas, ReporteGeneralItem } from "../types";
import { downloadReporteGeneralCsv } from "../utils/reportesCsv";
import "../style/PageContent.css";
import "../style/Reportes.css";

function Reportes() {
  const [reporteGeneral, setReporteGeneral] = useState<ReporteGeneralItem[]>(
    [],
  );
  const [estadisticas, setEstadisticas] = useState<Estadisticas | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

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
        setError(
          getApiErrorMessage(err, "No se pudieron cargar los reportes."),
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const loadReportes = useCallback(async (showLoading: boolean) => {
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const [respGeneral, respEstadisticas] = await Promise.all([
        reportesService.getReporteGeneral(),
        reportesService.getEstadisticas(),
      ]);
      setReporteGeneral(respGeneral.data);
      setEstadisticas(respEstadisticas.data);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "No se pudieron cargar los reportes."));
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  const tieneDatos = reporteGeneral.length > 0;

  const handleExport = () => {
    if (!tieneDatos) return;
    downloadReporteGeneralCsv(reporteGeneral);
    setActionMessage("Reporte CSV descargado correctamente.");
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Reportes y Estadísticas</h1>
        <div className="report-actions no-print">
          <button
            type="button"
            className="btn-secondary"
            onClick={handleExport}
            disabled={loading || !tieneDatos}
          >
            Exportar CSV
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => window.print()}
            disabled={loading || !tieneDatos}
          >
            Imprimir / PDF
          </button>
        </div>
      </div>

      {actionMessage && (
        <div className="alert-success" role="status" aria-live="polite">
          {actionMessage}
        </div>
      )}

      {error && (
        <div className="alert-error" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => void loadReportes(true)}
            disabled={loading}
          >
            Reintentar
          </button>
        </div>
      )}

      {loading ? (
        <p className="state-loading" role="status" aria-live="polite">
          Cargando reportes...
        </p>
      ) : error && !estadisticas ? null : (
        <>
          {/* Estadísticas Generales */}
          <div className="estadisticas-container">
            <h2>Estadísticas Generales</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Estudiantes</h3>
                <p className="stat-value">
                  {estadisticas?.totalEstudiantes ?? 0}
                </p>
              </div>
              <div className="stat-card">
                <h3>Total Notas</h3>
                <p className="stat-value">{estadisticas?.totalNotas ?? 0}</p>
              </div>
              <div className="stat-card">
                <h3>Promedio General</h3>
                <p className="stat-value">
                  {estadisticas?.promedioGeneral ?? 0}
                </p>
              </div>
              <div className="stat-card">
                <h3>Mejor Calificación</h3>
                <p className="stat-value">
                  {estadisticas?.mejorCalificacion ?? 0}
                </p>
              </div>
              <div className="stat-card">
                <h3>Peor Calificación</h3>
                <p className="stat-value">
                  {estadisticas?.peorCalificacion ?? 0}
                </p>
              </div>
              <div className="stat-card alert">
                <h3>Bajo Desempeño (&lt;60)</h3>
                <p className="stat-value">
                  {estadisticas?.estudiantesPorDebajo60 ?? 0}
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
            {tieneDatos ? (
              <div className="table-wrapper">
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
            ) : (
              <p className="state-empty">
                No hay estudiantes registrados para generar el reporte.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Reportes;
