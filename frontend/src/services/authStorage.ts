import type { Usuario } from "../types";

const TOKEN_KEY = "note-management.auth.token";
const USER_KEY = "note-management.auth.user";

export const AUTH_EXPIRED_EVENT = "note-management:auth-expired";

const isUsuario = (value: unknown): value is Usuario => {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "number" &&
    typeof candidate.nombre === "string" &&
    typeof candidate.usuario === "string"
  );
};

export const getStoredToken = (): string | null => {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const getStoredUser = (): Usuario | null => {
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isUsuario(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

export const saveAuthSession = (token: string, usuario: Usuario): void => {
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
    window.localStorage.setItem(USER_KEY, JSON.stringify(usuario));
  } catch {
    // Storage can be unavailable (private mode/quota); the in-memory session still works.
  }
};

export const clearAuthSession = (): void => {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
  } catch {
    // Ignore storage access errors while clearing.
  }
};

export const notifyAuthExpired = (): void => {
  window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
};
