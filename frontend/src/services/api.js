import axios from "axios";

const API_URL = import.meta.env.REACT_APP_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
});

export const estudiantesService = {
  getAll: () => api.get("/estudiantes"),
  getById: (id) => api.get(`/estudiantes/${id}`),
  create: (data) => api.post("/estudiantes", data),
  update: (id, data) => api.put(`/estudiantes/${id}`, data),
  delete: (id) => api.delete(`/estudiantes/${id}`),
};

export const notasService = {
  getAll: () => api.get("/notas"),
  getByEstudiante: (id) => api.get(`/notas/estudiante/${id}`),
  create: (data) => api.post("/notas", data),
  update: (id, data) => api.put(`/notas/${id}`, data),
  delete: (id) => api.delete(`/notas/${id}`),
};

export const reportesService = {
  getReporteGeneral: () => api.get("/reportes/general"),
  getEstadisticas: () => api.get("/reportes/estadisticas"),
};

export default api;
