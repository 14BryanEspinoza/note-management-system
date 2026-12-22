import axios from "axios";
import type {
  Estudiante,
  EstudiantePayload,
  Estadisticas,
  Nota,
  NotaPayload,
  ReporteGeneralItem,
} from "../types";

const API_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

const api = axios.create({
  baseURL: API_URL,
});

export const estudiantesService = {
  getAll: () => api.get<Estudiante[]>("/estudiantes"),
  getById: (id: number) => api.get<Estudiante>(`/estudiantes/${id}`),
  create: (data: EstudiantePayload) =>
    api.post<Estudiante>("/estudiantes", data),
  update: (id: number, data: EstudiantePayload) =>
    api.put<Estudiante>(`/estudiantes/${id}`, data),
  delete: (id: number) => api.delete<{ message: string }>(`/estudiantes/${id}`),
};

export const notasService = {
  getAll: () => api.get<Nota[]>("/notas"),
  getByEstudiante: (id: number) => api.get<Nota[]>(`/notas/estudiante/${id}`),
  create: (data: NotaPayload) => api.post<Nota>("/notas", data),
  update: (id: number, data: NotaPayload) =>
    api.put<Nota>(`/notas/${id}`, data),
  delete: (id: number) => api.delete<{ message: string }>(`/notas/${id}`),
};

export const reportesService = {
  getReporteGeneral: () => api.get<ReporteGeneralItem[]>("/reportes/general"),
  getEstadisticas: () => api.get<Estadisticas>("/reportes/estadisticas"),
};

export default api;
