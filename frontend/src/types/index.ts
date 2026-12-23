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

export interface Estadisticas {
  totalEstudiantes: number;
  totalNotas: number;
  promedioGeneral: number;
  mejorCalificacion: number;
  peorCalificacion: number;
  estudiantesPorDebajo60: number;
}
