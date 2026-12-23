import type { Request, Response } from "express";
import Sesion from "../models/Sesion";
import Usuario from "../models/Usuario";
import {
  getAuthenticatedSession,
  getAuthenticatedUser,
} from "../middleware/authMiddleware";
import {
  generateSessionToken,
  getSessionExpiration,
  removeExpiredSessions,
} from "../services/sessionService";
import { AppError } from "../utils/errors";
import { parseInput } from "../utils/validation";
import { loginSchema } from "../validation/auth";

const DUMMY_SALT = "00000000000000000000000000000000";
const DUMMY_HASH = Usuario.hashPassword("invalid-password", DUMMY_SALT);

const toPublicUsuario = (usuario: Usuario) => ({
  id: usuario.id,
  nombre: usuario.nombre,
  usuario: usuario.usuario,
});

export const login = async (req: Request, res: Response) => {
  const input = parseInput(loginSchema, req.body);
  const usuarioEncontrado = await Usuario.findOne({
    where: { usuario: input.usuario },
  });

  if (!usuarioEncontrado) {
    // Equalize response time for unknown users.
    Usuario.verifyPassword(input.password, DUMMY_SALT, DUMMY_HASH);
    throw new AppError(401, "Credenciales incorrectas");
  }

  const passwordValida = Usuario.verifyPassword(
    input.password,
    usuarioEncontrado.salt,
    usuarioEncontrado.passwordHash,
  );
  if (!passwordValida) {
    throw new AppError(401, "Credenciales incorrectas");
  }

  await removeExpiredSessions();

  const token = generateSessionToken();
  await Sesion.create({
    usuarioId: usuarioEncontrado.id,
    token,
    expiraAt: getSessionExpiration(),
  });

  res.json({
    token,
    usuario: toPublicUsuario(usuarioEncontrado),
  });
};

export const logout = async (req: Request, res: Response) => {
  const sesion = getAuthenticatedSession(req);
  await sesion.destroy();
  res.json({ message: "Sesión cerrada correctamente" });
};

export const getSession = async (req: Request, res: Response) => {
  const usuario = getAuthenticatedUser(req);
  const sesion = getAuthenticatedSession(req);
  res.json({
    usuario: toPublicUsuario(usuario),
    sesion: { expiraAt: sesion.expiraAt },
  });
};
