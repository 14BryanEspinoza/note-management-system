import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthContext, type AuthContextValue } from "./AuthContext";
import { authService } from "../services/api";
import {
  AUTH_EXPIRED_EVENT,
  clearAuthSession,
  getStoredToken,
  getStoredUser,
  saveAuthSession,
} from "../services/authStorage";
import type { LoginPayload, Usuario } from "../types";

const MAX_TIMEOUT_MS = 2_147_483_647;

interface AuthProviderProps {
  children: ReactNode;
}

function AuthProvider({ children }: AuthProviderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    const storedToken = getStoredToken();
    return storedToken ? getStoredUser() : null;
  });
  const [loading, setLoading] = useState<boolean>(() =>
    Boolean(getStoredToken()),
  );
  const [shouldValidate, setShouldValidate] = useState<boolean>(() =>
    Boolean(getStoredToken()),
  );
  const [sessionExpired, setSessionExpired] = useState(false);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !shouldValidate) return;

    let active = true;
    authService
      .getSesion()
      .then(({ data }) => {
        if (!active) return;
        setUsuario(data.usuario);
        saveAuthSession(token, data.usuario);
        setSessionExpired(false);
        setExpiresAt(data.sesion.expiraAt);
      })
      .catch(() => {
        if (!active) return;
        clearAuthSession();
        setToken(null);
        setUsuario(null);
        setExpiresAt(null);
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
        setShouldValidate(false);
      });

    return () => {
      active = false;
    };
  }, [token, shouldValidate]);

  useEffect(() => {
    if (!expiresAt) return;

    const expiryTime = new Date(expiresAt).getTime();
    if (!Number.isFinite(expiryTime)) return;

    const delay = Math.min(
      Math.max(expiryTime - Date.now(), 0),
      MAX_TIMEOUT_MS,
    );
    const timeoutId = window.setTimeout(() => {
      clearAuthSession();
      setToken(null);
      setUsuario(null);
      setExpiresAt(null);
      setSessionExpired(true);
    }, delay);

    return () => window.clearTimeout(timeoutId);
  }, [expiresAt]);

  useEffect(() => {
    const handleExpired = () => {
      clearAuthSession();
      setToken(null);
      setUsuario(null);
      setExpiresAt(null);
      setShouldValidate(false);
      setLoading(false);

      // Public pages (landing and contact form) remain usable with an
      // expired stored session; only protected routes and login show the
      // expiration flow.
      if (location.pathname === "/" || location.pathname === "/contacto") {
        setSessionExpired(false);
        return;
      }

      setSessionExpired(true);
      if (location.pathname !== "/login") {
        navigate("/login", {
          replace: true,
          state: { from: location.pathname },
        });
      }
    };

    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
  }, [location.pathname, navigate]);

  const login = useCallback(async (credentials: LoginPayload) => {
    const { data } = await authService.login(credentials);
    saveAuthSession(data.token, data.usuario);
    setToken(data.token);
    setUsuario(data.usuario);
    setExpiresAt(null);
    setShouldValidate(false);
    setSessionExpired(false);
    setLoading(false);
    return data.usuario;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // The local session must be cleared even if the server request fails.
    } finally {
      clearAuthSession();
      setToken(null);
      setUsuario(null);
      setExpiresAt(null);
      setShouldValidate(false);
      setLoading(false);
      setSessionExpired(false);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ usuario, token, loading, sessionExpired, login, logout }),
    [usuario, token, loading, sessionExpired, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
