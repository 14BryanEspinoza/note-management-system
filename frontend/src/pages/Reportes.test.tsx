import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import Reportes from "./Reportes";
import { ApiError, reportesService } from "../services/api";
import { downloadReporteGeneralCsv } from "../utils/reportesCsv";
import type { Estadisticas, ReporteGeneralItem } from "../types";

vi.mock("../components/ReportesChart", () => ({
  default: ({ estudiantes }: { estudiantes: unknown[] }) => (
    <div data-testid="reportes-chart">{estudiantes.length}</div>
  ),
}));

vi.mock("../utils/reportesCsv", () => ({
  downloadReporteGeneralCsv: vi.fn(),
}));

const reporte: ReporteGeneralItem[] = [
  {
    id: 1,
    nombre: "Ana Martínez",
    numeroIdentificacion: "ID-1",
    anio: 5,
    trimestre: 3,
    promedio: 88.5,
    cantidadNotas: 3,
  },
  {
    id: 2,
    nombre: "Luis García",
    numeroIdentificacion: "ID-2",
    anio: 2,
    trimestre: 1,
    promedio: 45,
    cantidadNotas: 2,
  },
];

const estadisticas: Estadisticas = {
  totalEstudiantes: 2,
  totalNotas: 5,
  promedioGeneral: 66.75,
  mejorCalificacion: 95,
  peorCalificacion: 40,
  estudiantesPorDebajo60: 1,
};

const mockReportes = (
  general: ReporteGeneralItem[] = reporte,
  stats: Estadisticas = estadisticas,
) => {
  vi.spyOn(reportesService, "getReporteGeneral").mockResolvedValue({
    data: general,
  } as never);
  vi.spyOn(reportesService, "getEstadisticas").mockResolvedValue({
    data: stats,
  } as never);
};

describe("Reportes page", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.mocked(downloadReporteGeneralCsv).mockReset();
  });

  it("loads statistics, table and chart, then exports CSV and prints", async () => {
    const user = userEvent.setup();
    mockReportes();
    const printSpy = vi
      .spyOn(window, "print")
      .mockImplementation(() => undefined);
    render(<Reportes />);

    expect(screen.getByText("Cargando reportes...")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByText("Ana Martínez")).toBeInTheDocument(),
    );
    expect(screen.getByText("66.75")).toBeInTheDocument();
    expect(screen.getByText("ID-1")).toBeInTheDocument();
    expect(screen.getByText("Aprobado")).toBeInTheDocument();
    expect(
      screen.getByText("Bajo Desempeño", { selector: "span" }),
    ).toBeInTheDocument();
    expect(await screen.findByTestId("reportes-chart")).toHaveTextContent("2");

    await user.click(screen.getByRole("button", { name: "Exportar CSV" }));
    expect(downloadReporteGeneralCsv).toHaveBeenCalledWith(reporte);
    expect(
      screen.getByText("Reporte CSV descargado correctamente."),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Imprimir / PDF" }));
    expect(printSpy).toHaveBeenCalledTimes(1);
  });

  it("shows an empty report state and disables export actions", async () => {
    mockReportes([], {
      totalEstudiantes: 0,
      totalNotas: 0,
      promedioGeneral: 0,
      mejorCalificacion: 0,
      peorCalificacion: 0,
      estudiantesPorDebajo60: 0,
    });
    render(<Reportes />);

    await waitFor(() =>
      expect(
        screen.getByText(
          "No hay estudiantes registrados para generar el reporte",
        ),
      ).toBeInTheDocument(),
    );
    expect(screen.getByRole("button", { name: "Exportar CSV" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Imprimir / PDF" }),
    ).toBeDisabled();
    expect(await screen.findByTestId("reportes-chart")).toHaveTextContent("0");
  });

  it("shows a load error and retries successfully", async () => {
    const user = userEvent.setup();
    vi.spyOn(reportesService, "getReporteGeneral")
      .mockRejectedValueOnce(new ApiError("Error de reportes", 500))
      .mockResolvedValueOnce({ data: reporte } as never);
    vi.spyOn(reportesService, "getEstadisticas")
      .mockRejectedValueOnce(new ApiError("Error de reportes", 500))
      .mockResolvedValueOnce({ data: estadisticas } as never);
    render(<Reportes />);

    await waitFor(() =>
      expect(screen.getByText("Error de reportes")).toBeInTheDocument(),
    );
    expect(
      screen.queryByText("Estadísticas Generales"),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    await waitFor(() =>
      expect(screen.getByText("Estadísticas Generales")).toBeInTheDocument(),
    );
    expect(screen.getByText("Ana Martínez")).toBeInTheDocument();
  });

  it("renders zeroed defaults when statistics are missing", async () => {
    vi.spyOn(reportesService, "getReporteGeneral").mockResolvedValue({
      data: reporte,
    } as never);
    vi.spyOn(reportesService, "getEstadisticas").mockResolvedValue({
      data: null,
    } as never);
    render(<Reportes />);

    await waitFor(() =>
      expect(screen.getByText("Ana Martínez")).toBeInTheDocument(),
    );
    expect(screen.getAllByText("0").length).toBeGreaterThan(0);
  });
});
