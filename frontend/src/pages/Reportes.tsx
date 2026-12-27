import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import Icon from "../components/Icon";
import usePageMeta from "../hooks/usePageMeta";
import { getApiErrorMessage, reportesService } from "../services/api";
import type { Estadisticas, ReporteGeneralItem } from "../types";
import { downloadReporteGeneralCsv } from "../utils/reportesCsv";
import "../style/PageContent.css";
import "../style/Reportes.css";
import "../style/Table.css";

const ReportesChart = lazy(() => import("../components/ReportesChart"));

function Reportes() {
  usePageMeta({
    title: "Reportes y estadísticas",
    description:
      "Consulta estadísticas académicas, el desempeño por estudiante y exporta los reportes en CSV o PDF.",
    noIndex: true,
  });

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
        <div>
          <span className="eyebrow">Análisis</span>
          <h1>Reportes y Estadísticas</h1>
          <p className="page-header__lead">
            Indicadores generales, desempeño por estudiante y exportación de
            resultados.
          </p>
        </div>
        <div className="report-actions no-print">
          <button
            type="button"
            className="btn btn--primary"
            onClick={handleExport}
            disabled={loading || !tieneDatos}
          >
            <Icon name="download" size={18} />
            Exportar CSV
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => window.print()}
            disabled={loading || !tieneDatos}
          >
            <Icon name="print" size={18} />
            Imprimir / PDF
          </button>
        </div>
      </div>

      <div className="report-print-header" aria-hidden="true">
        <strong>UNM Ricardo Morales Avilés</strong>
        <span>Sistema de Gestión Académica — Reporte de desempeño</span>
      </div>

      {actionMessage && (
        <div className="alert alert--success" role="status" aria-live="polite">
          <Icon name="check" size={20} />
          <div className="alert__body">
            <p>{actionMessage}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert--error" role="alert">
          <Icon name="alertCircle" size={20} />
          <div className="alert__body">
            <p>{error}</p>
            <div className="alert__actions">
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => void loadReportes(true)}
                disabled={loading}
              >
                Reintentar
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="state" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <p>Cargando reportes...</p>
        </div>
      ) : error && !estadisticas ? null : (
        <>
          <section
            className="report-stats"
            aria-labelledby="estadisticas-title"
          >
            <h2 id="estadisticas-title" className="page-section-title">
              Estadísticas Generales
            </h2>
            <div className="stats-grid">
              <article className="stat-card">
                <h3>Total Estudiantes</h3>
                <p className="stat-value">
                  {estadisticas?.totalEstudiantes ?? 0}
                </p>
              </article>
              <article className="stat-card">
                <h3>Total Notas</h3>
                <p className="stat-value">{estadisticas?.totalNotas ?? 0}</p>
              </article>
              <article className="stat-card">
                <h3>Promedio General</h3>
                <p className="stat-value">
                  {estadisticas?.promedioGeneral ?? 0}
                </p>
              </article>
              <article className="stat-card">
                <h3>Mejor Calificación</h3>
                <p className="stat-value">
                  {estadisticas?.mejorCalificacion ?? 0}
                </p>
              </article>
              <article className="stat-card">
                <h3>Peor Calificación</h3>
                <p className="stat-value">
                  {estadisticas?.peorCalificacion ?? 0}
                </p>
              </article>
              <article className="stat-card stat-card--alert">
                <h3>Bajo Desempeño (&lt;60)</h3>
                <p className="stat-value">
                  {estadisticas?.estudiantesPorDebajo60 ?? 0}
                </p>
              </article>
            </div>
          </section>

          <section className="report-panel" aria-labelledby="grafico-title">
            <h2 id="grafico-title">Desempeño Académico</h2>
            <Suspense
              fallback={
                <div className="state" role="status" aria-live="polite">
                  <span className="spinner" aria-hidden="true" />
                  <p>Cargando gráfico...</p>
                </div>
              }
            >
              <ReportesChart estudiantes={reporteGeneral} />
            </Suspense>
          </section>

          <section
            className="report-panel tabla-desempenio"
            aria-labelledby="tabla-title"
          >
            <h2 id="tabla-title">Desempeño por Estudiante</h2>
            {tieneDatos ? (
              <div
                className="table-wrapper"
                role="region"
                aria-label="Tabla de desempeño por estudiante"
                // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Scrollable region must be keyboard focusable (WCAG 2.1.1).
                tabIndex={0}
              >
                <table className="table">
                  <caption className="sr-only">
                    Desempeño por estudiante con identificación, año, trimestre,
                    promedio, cantidad de notas y estado
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Estudiante</th>
                      <th scope="col">Identificación</th>
                      <th scope="col">Año</th>
                      <th scope="col">Trimestre</th>
                      <th scope="col">Promedio</th>
                      <th scope="col">Cantidad de Notas</th>
                      <th scope="col">Estado</th>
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
              <div className="state">
                <div className="state__icon" aria-hidden="true">
                  <Icon name="reports" size={26} />
                </div>
                <p className="state__title">
                  No hay estudiantes registrados para generar el reporte
                </p>
                <p>
                  Registra estudiantes y notas para ver el desempeño académico.
                </p>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default Reportes;
