import axios from "axios";
import type {
  Contacto,
  ContactoPayload,
  Estudiante,
  EstudiantePayload,
  Estadisticas,
  LoginPayload,
  LoginResponse,
  Nota,
  NotaPayload,
  ReporteEstudiante,
  ReporteGeneralItem,
  SesionActual,
} from "../types";
import {
  clearAuthSession,
  getStoredToken,
  notifyAuthExpired,
} from "./authStorage";

const API_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");
const REQUEST_TIMEOUT_MS = 15_000;

export class ApiError extends Error {
  readonly error: string;
  readonly status?: number;
  readonly details?: unknown;

  constructor(error: string, status?: number, details?: unknown) {
    super(error);
    this.name = "ApiError";
    this.error = error;
    this.status = status;
    this.details = details;
  }
}

const isLoginEndpoint = (url?: string): boolean => {
  if (!url) return false;
  return url === "/auth/login" || url.endsWith("/auth/login");
};

const statusFallbackMessage = (status?: number): string => {
  switch (status) {
    case 400:
      return "La solicitud no es válida.";
    case 401:
      return "La sesión ha expirado. Inicie sesión nuevamente.";
    case 403:
      return "No tiene permiso para realizar esta acción.";
    case 404:
      return "El recurso solicitado no existe.";
    case 409:
      return "Ya existe un registro con esos datos.";
    case 429:
      return "Demasiadas solicitudes. Intente nuevamente más tarde.";
    default:
      return status !== undefined && status >= 500
        ? "Error interno del servidor. Intente nuevamente más tarde."
        : "Ocurrió un error al procesar la solicitud.";
  }
};

const getFallbackMessage = (error: {
  code?: string;
  response?: { status?: number };
}): string => {
  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return "La solicitud tardó demasiado tiempo. Intente nuevamente.";
  }
  if (!error.response) {
    return "No se pudo conectar con el servidor. Verifique su conexión e intente nuevamente.";
  }
  return statusFallbackMessage(error.response.status);
};

const api = axios.create({
  baseURL: API_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(
        error instanceof Error
          ? error
          : new ApiError("Ocurrió un error inesperado."),
      );
    }

    const status = error.response?.status;
    const data = error.response?.data as
      { error?: unknown; details?: unknown } | undefined;
    const serverMessage =
      typeof data?.error === "string" && data.error.trim().length > 0
        ? data.error
        : null;

    if (status === 401 && !isLoginEndpoint(error.config?.url)) {
      clearAuthSession();
      notifyAuthExpired();
    }

    return Promise.reject(
      new ApiError(
        serverMessage ?? getFallbackMessage(error),
        status,
        data?.details,
      ),
    );
  },
);

export const getApiErrorMessage = (
  error: unknown,
  fallback: string,
): string => {
  if (error instanceof ApiError && error.message.trim().length > 0) {
    return error.message;
  }
  return fallback;
};

export const authService = {
  login: (data: LoginPayload) => api.post<LoginResponse>("/auth/login", data),
  logout: () => api.post<{ message: string }>("/auth/logout"),
  getSesion: () => api.get<SesionActual>("/auth/sesion"),
};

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
  getReporteEstudiante: (id: number) =>
    api.get<ReporteEstudiante>(`/reportes/estudiante/${id}`),
};

export const contactosService = {
  create: (data: ContactoPayload) =>
    api.post<{ message: string }>("/contactos", data),
  getAll: () => api.get<Contacto[]>("/contactos"),
  delete: (id: number) => api.delete<{ message: string }>(`/contactos/${id}`),
};

export default api;
