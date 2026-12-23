import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import { useAuth } from "../context/AuthContext";
import "../style/Navbar.css";

function Navbar() {
  const { usuario, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
      navigate("/", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <nav className="navbar-main" aria-label="Navegación principal">
      <div className="nav-brand">
        <Link to="/" aria-label="Ir al inicio">
          <img src={logo} alt="Logo de la UNM Ricardo Morales Avilés" />
        </Link>
      </div>

      <ul className="nav-menu">
        <li>
          <NavLink to="/" end>
            Inicio
          </NavLink>
        </li>
        <li>
          <NavLink to="/contacto">Contacto</NavLink>
        </li>
        {!loading && usuario ? (
          <>
            <li>
              <NavLink to="/dashboard">Dashboard</NavLink>
            </li>
            <li>
              <NavLink to="/estudiantes">Estudiantes</NavLink>
            </li>
            <li>
              <NavLink to="/notas">Notas</NavLink>
            </li>
            <li>
              <NavLink to="/reportes">Reportes</NavLink>
            </li>
            <li>
              <NavLink to="/contactos">Contactos</NavLink>
            </li>
          </>
        ) : null}
      </ul>

      <div className="nav-actions">
        {loading ? (
          <span className="nav-status" role="status">
            Cargando...
          </span>
        ) : usuario ? (
          <>
            <span className="nav-user">Hola, {usuario.nombre}</span>
            <button
              type="button"
              className="nav-logout"
              onClick={() => void handleLogout()}
              disabled={loggingOut}
            >
              {loggingOut ? "Cerrando..." : "Cerrar sesión"}
            </button>
          </>
        ) : (
          <Link to="/login" className="nav-login">
            Iniciar sesión
          </Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
