import React from "react";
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
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";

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

function ReportesChart({ estudiantes }) {
  if (!estudiantes || estudiantes.length === 0) {
    return <p>No hay datos para mostrar</p>;
  }

  const labels = estudiantes.map((e) => `${e.nombre} ${e.apellido}`);
  const promedios = estudiantes.map((e) => parseFloat(e.promedio));

  const chartData = {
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

  const options = {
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