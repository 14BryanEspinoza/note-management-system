import type { ReporteGeneralItem } from "../types";

const FORMULA_PREFIX_PATTERN = /^[=+\-@\t\r]/;
const NEEDS_QUOTING_PATTERN = /[",\r\n]/;

export const escapeCsvCell = (value: string | number): string => {
  const text = String(value);
  const needsFormulaGuard =
    typeof value === "string" && FORMULA_PREFIX_PATTERN.test(text);
  const guarded = needsFormulaGuard ? `'${text}` : text;

  if (NEEDS_QUOTING_PATTERN.test(guarded)) {
    return `"${guarded.replaceAll('"', '""')}"`;
  }
  return guarded;
};

export const buildReporteGeneralCsv = (
  reportes: ReporteGeneralItem[],
): string => {
  const headers = [
    "Estudiante",
    "Número de identificación",
    "Año",
    "Trimestre",
    "Promedio",
    "Cantidad de notas",
    "Estado",
  ];
  const rows = reportes.map((reporte) => [
    reporte.nombre,
    reporte.numeroIdentificacion,
    reporte.anio,
    reporte.trimestre,
    reporte.promedio,
    reporte.cantidadNotas,
    reporte.promedio < 60 ? "Bajo desempeño" : "Aprobado",
  ]);

  const lines = [headers, ...rows].map((row) =>
    row.map((cell) => escapeCsvCell(cell)).join(","),
  );

  return `\uFEFF${lines.join("\r\n")}\r\n`;
};

export const downloadReporteGeneralCsv = (
  reportes: ReporteGeneralItem[],
  filename = "reporte-general.csv",
): void => {
  const blob = new Blob([buildReporteGeneralCsv(reportes)], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
};
