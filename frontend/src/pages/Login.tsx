import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../services/api";
import "../style/Form.css";
import "../style/PageContent.css";

const KNOWN_PROTECTED_ROUTES = [
  "/dashboard",
  "/estudiantes",
  "/notas",
  "/reportes",
  "/contactos",
];

const resolveSafeRedirect = (state: unknown): string => {
  if (typeof state === "object" && state !== null && "from" in state) {
    const from = (state as { from?: unknown }).from;
    if (typeof from === "string") {
      const pathname = from.split(/[?#]/)[0];
      if (KNOWN_PROTECTED_ROUTES.includes(pathname)) {
        return pathname;
      }
    }
  }
  return "/dashboard";
};

function Login() {
  const { usuario, loading, sessionExpired, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [nombreUsuario, setNombreUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!loading && usuario) {
    return <Navigate to="/dashboard" replace />;
  }

  if (loading) {
    return (
      <div className="page-content" role="status" aria-live="polite">
        <p>Validando sesión...</p>
      </div>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const usuarioLimpio = nombreUsuario.trim();
    if (!usuarioLimpio || !password) {
      setError("Ingrese su usuario y contraseña.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await login({ usuario: usuarioLimpio, password });
      navigate(resolveSafeRedirect(location.state), { replace: true });
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "No se pudo iniciar sesión."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-content">
      <div className="auth-container">
        <h1>Iniciar sesión</h1>

        {sessionExpired && (
          <div className="alert-info" role="status" aria-live="polite">
            Tu sesión ha expirado. Inicia sesión nuevamente para continuar.
          </div>
        )}

        {error && (
          <div id="login-error" className="alert-error" role="alert">
            {error}
          </div>
        )}

        <form
          className="form auth-form"
          onSubmit={(event) => void handleSubmit(event)}
          noValidate
        >
          <div className="form-field">
            <label htmlFor="login-usuario">Usuario</label>
            <input
              id="login-usuario"
              name="usuario"
              type="text"
              autoComplete="username"
              value={nombreUsuario}
              onChange={(event) => setNombreUsuario(event.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "login-error" : undefined}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Contraseña</label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "login-error" : undefined}
              required
            />
          </div>

          <button type="submit" className="btn-submit" disabled={submitting}>
            {submitting ? "Ingresando..." : "Ingresar"}
          </button>

          {import.meta.env.DEV && (
            <p className="demo-credentials">
              Credenciales de demostración: <strong>admin</strong> /{" "}
              <strong>admin123</strong>
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

export default Login;
