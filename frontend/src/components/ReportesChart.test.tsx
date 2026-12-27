import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ReportesChart from "./ReportesChart";
import type { ReporteGeneralItem } from "../types";

const themeState = vi.hoisted(() => ({ theme: "light" as "light" | "dark" }));

vi.mock("../context/ThemeContext", () => ({
  useTheme: () => themeState,
}));

vi.mock("react-chartjs-2", () => ({
  Line: ({ data, options }: { data: unknown; options: unknown }) => (
    <div
      data-testid="chart-line"
      data-chart={JSON.stringify({ data, options })}
    />
  ),
}));

const estudiantes: ReporteGeneralItem[] = [
  {
    id: 1,
    nombre: "Ana Martínez",
    numeroIdentificacion: "ID-1",
    anio: 5,
    trimestre: 3,
    promedio: 88.5,
    cantidadNotas: 3,
  },
];

const chartProps = () => {
  const element = screen.getByTestId("chart-line");
  return JSON.parse(element.getAttribute("data-chart") ?? "{}") as {
    data: {
      labels: string[];
      datasets: Array<{ data: number[]; borderColor: string }>;
    };
    options: {
      plugins: {
        legend: { labels: { color: string } };
        title: { text: string; color: string };
      };
      scales: { x: { ticks: { color: string } } };
    };
  };
};

describe("ReportesChart", () => {
  beforeEach(() => {
    themeState.theme = "light";
  });

  it("shows an empty state when there is no data", () => {
    render(<ReportesChart estudiantes={[]} />);
    expect(
      screen.getByText("No hay datos disponibles para generar el gráfico."),
    ).toBeInTheDocument();
  });

  it("renders chart data and options using the light palette", () => {
    render(<ReportesChart estudiantes={estudiantes} />);

    expect(
      screen.getByRole("img", {
        name: "Gráfico de líneas con el promedio de calificaciones por estudiante",
      }),
    ).toBeInTheDocument();
    const props = chartProps();
    expect(props.data.labels).toEqual(["Ana Martínez"]);
    expect(props.data.datasets[0].data).toEqual([88.5]);
    expect(props.data.datasets[0].borderColor).toBe("#0077a6");
    expect(props.options.plugins.title.color).toBe("#1c2a3a");
    expect(props.options.plugins.title.text).toBe(
      "Desempeño académico de estudiantes",
    );
    expect(props.options.scales.x.ticks.color).toBe("#1c2a3a");
  });

  it("uses the dark palette and falls back to light while printing", () => {
    themeState.theme = "dark";
    render(<ReportesChart estudiantes={estudiantes} />);

    expect(chartProps().data.datasets[0].borderColor).toBe("#7dd3fc");
    expect(chartProps().options.plugins.legend.labels.color).toBe("#e6eef7");

    act(() => {
      window.dispatchEvent(new Event("beforeprint"));
    });
    expect(chartProps().data.datasets[0].borderColor).toBe("#0077a6");
    expect(chartProps().options.plugins.legend.labels.color).toBe("#1c2a3a");

    act(() => {
      window.dispatchEvent(new Event("afterprint"));
    });
    expect(chartProps().data.datasets[0].borderColor).toBe("#7dd3fc");
  });
});
