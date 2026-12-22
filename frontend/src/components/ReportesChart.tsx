import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  type ChartData,
  type ChartOptions,
} from "chart.js";
import { Line } from "react-chartjs-2";
import type { ReporteGeneralItem } from "../types";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

interface ReportesChartProps {
  estudiantes: ReporteGeneralItem[];
}

function ReportesChart({ estudiantes }: ReportesChartProps) {
  if (!estudiantes || estudiantes.length === 0) {
    return <p>No hay datos para mostrar</p>;
  }

  const labels = estudiantes.map((estudiante) => estudiante.nombre);
  const promedios = estudiantes.map((estudiante) =>
    Number(estudiante.promedio),
  );

  const chartData: ChartData<"line"> = {
    labels,
    datasets: [
      {
        label: "Promedio por Estudiante",
        data: promedios,
        borderColor: "#009dd5",
        backgroundColor: "rgba(0, 157, 213, 0.1)",
        borderWidth: 2,
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const options: ChartOptions<"line"> = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Desempeño Académico de Estudiantes",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
      },
    },
  };

  return <Line data={chartData} options={options} />;
}

export default ReportesChart;
