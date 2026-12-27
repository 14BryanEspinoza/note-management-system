import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import Icon from "../components/Icon";
import { useAuth } from "../context/AuthContext";
import usePageMeta from "../hooks/usePageMeta";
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
  usePageMeta({
    title: "Iniciar sesión",
    description:
      "Inicia sesión en el Sistema de Gestión Académica de la UNM Ricardo Morales Avilés.",
    noIndex: true,
  });

  const { usuario, loading, sessionExpired, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const errorRef = useRef<HTMLDivElement>(null);

  const [nombreUsuario, setNombreUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (error) {
      errorRef.current?.focus();
    }
  }, [error]);

  if (!loading && usuario) {
    return <Navigate to="/dashboard" replace />;
  }

  if (loading) {
    return (
      <div className="page-content">
        <div className="state route-fallback" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <p>Validando sesión...</p>
        </div>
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
        <header className="auth-header">
          <div className="auth-header__icon" aria-hidden="true">
            <Icon name="login" size={26} />
          </div>
          <h1>Iniciar sesión</h1>
          <p>Accede al panel de gestión académica con tus credenciales.</p>
        </header>

        {sessionExpired && (
          <div className="alert alert--info" role="status" aria-live="polite">
            <Icon name="info" size={20} />
            <div className="alert__body">
              <p>
                Tu sesión ha expirado. Inicia sesión nuevamente para continuar.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div
            ref={errorRef}
            id="login-error"
            className="alert alert--error"
            role="alert"
            tabIndex={-1}
          >
            <Icon name="alertCircle" size={20} />
            <div className="alert__body">
              <p>{error}</p>
            </div>
          </div>
        )}

        <form
          className="form auth-form"
          onSubmit={(event) => void handleSubmit(event)}
          noValidate
          aria-busy={submitting}
        >
          <p className="form-legend">
            Los campos marcados con <span aria-hidden="true">*</span> son
            obligatorios.
          </p>

          <div className="form-field">
            <label htmlFor="login-usuario">
              Usuario{" "}
              <span className="required-mark" aria-hidden="true">
                *
              </span>
            </label>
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
            <label htmlFor="login-password">
              Contraseña{" "}
              <span className="required-mark" aria-hidden="true">
                *
              </span>
            </label>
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

          <button
            type="submit"
            className="btn btn--primary btn--block"
            disabled={submitting}
          >
            {submitting ? "Ingresando..." : "Ingresar"}
          </button>

          {import.meta.env.DEV && (
            <p className="demo-credentials">
              Credenciales de demostración: <strong>admin</strong> /{" "}
              <strong>admin123</strong>
            </p>
          )}
        </form>

        <p className="auth-footer">
          <Link to="/">Volver al inicio</Link> ·{" "}
          <Link to="/contacto">¿Necesitas ayuda? Contáctanos</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
