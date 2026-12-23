import type { Request, Response } from "express";
import Estudiante from "../models/Estudiante";
import Nota from "../models/Nota";
import { AppError } from "../utils/errors";
import { parseIdParam } from "../utils/validation";

const average = (values: number[]): number =>
  values.length > 0
    ? values.reduce((total, value) => total + value, 0) / values.length
    : 0;

const roundToTwo = (value: number): number => Number(value.toFixed(2));

// General report
export const getReporteGeneral = async (_req: Request, res: Response) => {
  const estudiantes = await Estudiante.findAll({ include: Nota });

  const reporte = estudiantes.map((estudiante) => {
    const calificaciones = (estudiante.Nota ?? []).map((nota) =>
      Number(nota.calificacion),
    );

    return {
      id: estudiante.id,
      nombre: `${estudiante.nombre} ${estudiante.apellido}`,
      numeroIdentificacion: estudiante.numeroIdentificacion,
      anio: estudiante.anio,
      trimestre: estudiante.trimestre,
      promedio: roundToTwo(average(calificaciones)),
      cantidadNotas: calificaciones.length,
    };
  });

  res.json(reporte);
};

// General statistics
export const getEstadisticas = async (_req: Request, res: Response) => {
  const totalEstudiantes = await Estudiante.count();
  const totalNotas = await Nota.count();

  const notas = await Nota.findAll();
  const calificaciones = notas.map((nota) => Number(nota.calificacion));

  const mejorCalificacion =
    calificaciones.length > 0 ? Math.max(...calificaciones) : 0;
  const peorCalificacion =
    calificaciones.length > 0 ? Math.min(...calificaciones) : 0;

  const estudiantes = await Estudiante.findAll({ include: Nota });
  const estudiantesPorDebajo60 = estudiantes.filter((estudiante) => {
    const notasEstudiante = estudiante.Nota ?? [];
    if (notasEstudiante.length === 0) return false;

    const promedio = average(
      notasEstudiante.map((nota) => Number(nota.calificacion)),
    );
    return promedio < 60;
  }).length;

  res.json({
    totalEstudiantes,
    totalNotas,
    promedioGeneral: roundToTwo(average(calificaciones)),
    mejorCalificacion,
    peorCalificacion,
    estudiantesPorDebajo60,
  });
};

// Individual report for one student
export const getReporteByEstudiante = async (req: Request, res: Response) => {
  const id = parseIdParam(req.params);
  const estudiante = await Estudiante.findByPk(id, { include: Nota });
  if (!estudiante) {
    throw new AppError(404, "Estudiante no encontrado");
  }

  const notas = (estudiante.Nota ?? []).map((nota) => ({
    id: nota.id,
    materia: nota.materia,
    calificacion: Number(nota.calificacion),
    fecha: nota.createdAt,
  }));

  res.json({
    estudiante: {
      id: estudiante.id,
      nombre: `${estudiante.nombre} ${estudiante.apellido}`,
      numeroIdentificacion: estudiante.numeroIdentificacion,
      anio: estudiante.anio,
      trimestre: estudiante.trimestre,
      correo: estudiante.correo,
    },
    promedio: roundToTwo(average(notas.map((nota) => nota.calificacion))),
    totalNotas: notas.length,
    notas,
  });
};
