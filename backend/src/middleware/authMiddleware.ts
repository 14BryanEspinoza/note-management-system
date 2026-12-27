import type { NextFunction, Request, Response } from "express";
import Sesion from "../models/Sesion";
import Usuario from "../models/Usuario";
import { AppError } from "../utils/errors";

const extractBearerToken = (header: string | undefined): string | null => {
  if (!header) return null;
  const match = header.match(/^Bearer\s+(\S+)$/i);
  return match ? match[1] : null;
};

/**
 * Validates `Authorization: Bearer <token>` against an active, non-expired
 * server-side session and attaches the user, session and token to the request.
 */
export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) {
      res.status(401).json({ error: "No autorizado: debe iniciar sesión" });
      return;
    }

    const sesion = await Sesion.findOne({
      where: { token },
      include: [{ model: Usuario }],
    });

    if (!sesion || !sesion.Usuario) {
      res.status(401).json({ error: "Sesión inválida" });
      return;
    }

    const expiresAt = new Date(sesion.expiraAt).getTime();
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
      await sesion.destroy();
      res.status(401).json({ error: "Sesión expirada" });
      return;
    }

    req.usuario = sesion.Usuario;
    req.sesion = sesion;
    req.token = token;
    next();
  } catch (error) {
    next(error);
  }
};

export const getAuthenticatedUser = (req: Request): Usuario => {
  if (!req.usuario) {
    throw new AppError(401, "No autorizado: debe iniciar sesión");
  }
  return req.usuario;
};

export const getAuthenticatedSession = (req: Request): Sesion => {
  if (!req.sesion) {
    throw new AppError(401, "No autorizado: debe iniciar sesión");
  }
  return req.sesion;
};
