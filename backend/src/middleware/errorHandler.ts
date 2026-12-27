import type { NextFunction, Request, Response } from "express";
import {
  ForeignKeyConstraintError,
  UniqueConstraintError,
  ValidationError,
} from "sequelize";
import { AppError } from "../utils/errors";

const sendError = (
  res: Response,
  statusCode: number,
  message: string,
  details?: unknown,
): void => {
  const payload: { error: string; details?: unknown } = { error: message };
  if (details !== undefined) payload.details = details;
  res.status(statusCode).json(payload);
};

const mapUniqueConstraintError = (error: UniqueConstraintError): string => {
  const fields = [
    ...Object.keys(error.fields ?? {}),
    ...error.errors.map((item) => item.path ?? ""),
  ];
  if (fields.includes("numeroIdentificacion")) {
    return "Ya existe un estudiante con ese número de identificación";
  }
  if (fields.includes("usuario")) {
    return "El nombre de usuario ya está en uso";
  }
  if (fields.includes("token")) {
    return "La sesión ya existe";
  }
  return "Ya existe un registro con esos datos";
};

const mapSequelizeValidationError = (error: ValidationError): string => {
  const item = error.errors[0];
  if (!item) return "Datos inválidos";

  switch (item.validatorKey) {
    case "isEmail":
      return "El correo electrónico no es válido";
    case "notNull":
    case "notEmpty":
      return "Faltan campos obligatorios";
    case "min":
    case "max":
      return "El valor está fuera del rango permitido";
    default:
      return "Datos inválidos";
  }
};

export const notFoundHandler = (_req: Request, res: Response): void => {
  sendError(res, 404, "Ruta no encontrada");
};

export const errorHandler = (
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (error instanceof AppError) {
    sendError(res, error.statusCode, error.message, error.details);
    return;
  }

  if (error instanceof UniqueConstraintError) {
    sendError(res, 409, mapUniqueConstraintError(error));
    return;
  }

  if (error instanceof ForeignKeyConstraintError) {
    sendError(res, 400, "El registro relacionado no existe");
    return;
  }

  if (error instanceof ValidationError) {
    sendError(res, 400, mapSequelizeValidationError(error));
    return;
  }

  const statusCandidate =
    typeof error === "object" && error !== null && "status" in error
      ? (error as { status?: unknown }).status
      : undefined;

  if (
    typeof statusCandidate === "number" &&
    statusCandidate >= 400 &&
    statusCandidate < 500
  ) {
    const message =
      statusCandidate === 413
        ? "El cuerpo de la solicitud es demasiado grande"
        : "La solicitud no es válida";
    sendError(res, statusCandidate, message);
    return;
  }

  console.error("Error no controlado:", error);
  sendError(res, 500, "Error interno del servidor");
};
