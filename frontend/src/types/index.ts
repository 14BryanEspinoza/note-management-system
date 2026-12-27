export interface Usuario {
  id: number;
  nombre: string;
  usuario: string;
}

export interface LoginPayload {
  usuario: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  usuario: Usuario;
}

export interface SesionActual {
  usuario: Usuario;
  sesion: {
    expiraAt: string;
  };
}

export interface Estudiante {
  id: number;
  nombre: string;
  apellido: string;
  numeroIdentificacion: string;
  anio: number;
  trimestre: number;
  correo?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface EstudiantePayload {
  nombre: string;
  apellido: string;
  numeroIdentificacion: string;
  anio: number;
  trimestre: number;
  correo?: string;
}

export interface Nota {
  id: number;
  estudianteId: number;
  materia: string;
  calificacion: number;
  createdAt: string;
  updatedAt?: string;
  Estudiante?: Estudiante;
}

export interface NotaPayload {
  estudianteId: number;
  materia: string;
  calificacion: number;
}

export interface ReporteGeneralItem {
  id: number;
  nombre: string;
  numeroIdentificacion: string;
  anio: number;
  trimestre: number;
  promedio: number;
  cantidadNotas: number;
}

export interface ReporteEstudiante {
  estudiante: {
    id: number;
    nombre: string;
    numeroIdentificacion: string;
    anio: number;
    trimestre: number;
    correo?: string | null;
  };
  promedio: number;
  totalNotas: number;
  notas: Array<{
    id: number;
    materia: string;
    calificacion: number;
    fecha: string;
  }>;
}

export interface Estadisticas {
  totalEstudiantes: number;
  totalNotas: number;
  promedioGeneral: number;
  mejorCalificacion: number;
  peorCalificacion: number;
  estudiantesPorDebajo60: number;
}

export interface Contacto {
  id: number;
  nombre: string;
  correo: string;
  asunto: string;
  mensaje: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ContactoPayload {
  nombre: string;
  correo: string;
  asunto: string;
  mensaje: string;
}
