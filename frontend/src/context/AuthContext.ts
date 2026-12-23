import { createContext, useContext } from "react";
import type { LoginPayload, Usuario } from "../types";

export interface AuthContextValue {
  usuario: Usuario | null;
  token: string | null;
  loading: boolean;
  sessionExpired: boolean;
  login: (credentials: LoginPayload) => Promise<Usuario>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider.");
  }
  return context;
}
