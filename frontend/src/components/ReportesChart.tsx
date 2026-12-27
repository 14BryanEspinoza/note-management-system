import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Title,
  Tooltip,
  Legend,
  type ChartData,
  type ChartOptions,
} from "chart.js";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Line } from "react-chartjs-2";
import { useTheme } from "../context/ThemeContext";
import type { ReporteGeneralItem } from "../types";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Title,
  Tooltip,
  Legend,
);

interface ReportesChartProps {
  estudiantes: ReporteGeneralItem[];
}

function ReportesChart({ estudiantes }: ReportesChartProps) {
  const { theme } = useTheme();
  const [printing, setPrinting] = useState(false);

  // Print always uses the light chart palette so the canvas stays readable on paper.
  useEffect(() => {
    const handleBeforePrint = () => {
      flushSync(() => setPrinting(true));
    };
    const handleAfterPrint = () => setPrinting(false);

    window.addEventListener("beforeprint", handleBeforePrint);
    window.addEventListener("afterprint", handleAfterPrint);
    return () => {
      window.removeEventListener("beforeprint", handleBeforePrint);
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, []);

  const isDark = theme === "dark" && !printing;

  if (!estudiantes || estudiantes.length === 0) {
    return (
      <div className="state" role="status">
        <p>No hay datos disponibles para generar el gráfico.</p>
      </div>
    );
  }

  const textColor = isDark ? "#e6eef7" : "#1c2a3a";
  const gridColor = isDark
    ? "rgba(169, 187, 207, 0.2)"
    : "rgba(72, 89, 109, 0.14)";
  const lineColor = isDark ? "#7dd3fc" : "#0077a6";
  const fillColor = isDark
    ? "rgba(125, 211, 252, 0.16)"
    : "rgba(0, 119, 166, 0.14)";

  const labels = estudiantes.map((estudiante) => estudiante.nombre);
  const promedios = estudiantes.map((estudiante) =>
    Number(estudiante.promedio),
  );

  const chartData: ChartData<"line"> = {
    labels,
    datasets: [
      {
        label: "Promedio por estudiante",
        data: promedios,
        borderColor: lineColor,
        backgroundColor: fillColor,
        pointBackgroundColor: lineColor,
        pointBorderColor: lineColor,
        borderWidth: 2,
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          color: textColor,
          usePointStyle: true,
        },
      },
      title: {
        display: true,
        text: "Desempeño académico de estudiantes",
        color: textColor,
      },
    },
    scales: {
      x: {
        ticks: { color: textColor },
        grid: { color: gridColor },
      },
      y: {
        beginAtZero: true,
        suggestedMax: 100,
        ticks: { color: textColor },
        grid: { color: gridColor },
      },
    },
  };

  return (
    <div
      className="chart-wrapper"
      role="img"
      aria-label="Gráfico de líneas con el promedio de calificaciones por estudiante"
    >
      <Line
        data={chartData}
        options={options}
        role="presentation"
        aria-hidden="true"
      />
    </div>
  );
}

export default ReportesChart;
