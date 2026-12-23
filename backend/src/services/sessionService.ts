import crypto from "node:crypto";
import { Op } from "sequelize";
import { env } from "../config/env";
import Sesion from "../models/Sesion";
import { getErrorMessage } from "../utils/errors";

const SESSION_CLEANUP_INTERVAL_MS = 60 * 60 * 1000;

export const generateSessionToken = (): string =>
  crypto.randomBytes(32).toString("hex");

export const getSessionExpiration = (now = Date.now()): Date =>
  new Date(now + env.sessionHours * 60 * 60 * 1000);

export const removeExpiredSessions = async (): Promise<number> =>
  Sesion.destroy({ where: { expiraAt: { [Op.lt]: new Date() } } });

/**
 * Starts a periodic cleanup of expired sessions. The interval is unref'd so it
 * never prevents the process from exiting. Returns a function that stops it.
 */
export const startSessionCleanup = (): (() => void) => {
  const interval = setInterval(() => {
    void removeExpiredSessions().catch((error) => {
      console.error(
        "No se pudieron limpiar las sesiones expiradas:",
        getErrorMessage(error),
      );
    });
  }, SESSION_CLEANUP_INTERVAL_MS);
  interval.unref();
  return () => clearInterval(interval);
};
