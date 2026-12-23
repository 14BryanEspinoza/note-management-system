import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import { useAuth } from "../context/AuthContext";
import Icon, { type IconName } from "./Icon";
import ThemeToggle from "./ThemeToggle";
import "../style/Navbar.css";

interface NavItem {
  to: string;
  label: string;
  icon: IconName;
}

const PUBLIC_LINKS: NavItem[] = [
  { to: "/", label: "Inicio", icon: "home" },
  { to: "/contacto", label: "Contacto", icon: "mail" },
];

const PRIVATE_LINKS: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { to: "/estudiantes", label: "Estudiantes", icon: "students" },
  { to: "/notas", label: "Notas", icon: "notes" },
  { to: "/reportes", label: "Reportes", icon: "reports" },
  { to: "/contactos", label: "Contactos", icon: "inbox" },
];

const PANEL_ID = "primary-navigation-panel";
const DESKTOP_QUERY = "(min-width: 1321px)";

function Navbar() {
  const { usuario, loading, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // The panel is tied to the path where it was opened, so navigating closes it.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const menuOpen = openPath === location.pathname;
  const [loggingOut, setLoggingOut] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const closeMenu = (restoreFocus = false) => {
    setOpenPath(null);
    if (restoreFocus) {
      menuButtonRef.current?.focus();
    }
  };

  // Close and unlock the panel when switching to the desktop layout.
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mediaQuery = window.matchMedia(DESKTOP_QUERY);
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpenPath(null);
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // Focus the first item when the mobile panel opens, and close on Escape.
  useEffect(() => {
    if (!menuOpen) return;

    const firstFocusable =
      panelRef.current?.querySelector<HTMLElement>("a[href], button");
    firstFocusable?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpenPath(null);
      menuButtonRef.current?.focus();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
      closeMenu();
      navigate("/", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  const links = usuario ? [...PUBLIC_LINKS, ...PRIVATE_LINKS] : PUBLIC_LINKS;

  const isActiveLink = (to: string): boolean => {
    if (to === "/") return location.pathname === "/";
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Navegación principal">
        <Link
          className="brand"
          to="/"
          aria-label="Sistema de Gestión Académica — ir al inicio"
        >
          <img
            className="brand-logo"
            src={logo}
            alt="Escudo de la UNM Ricardo Morales Avilés"
            width={32}
            height={46}
          />
          <span className="brand-text">
            <span className="brand-name">UNM Ricardo Morales Avilés</span>
            <span className="brand-subtitle">Sistema de Gestión Académica</span>
          </span>
        </Link>

        <button
          ref={menuButtonRef}
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls={PANEL_ID}
          aria-label={
            menuOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"
          }
          title={menuOpen ? "Cerrar menú" : "Abrir menú"}
          onClick={() =>
            setOpenPath((current) =>
              current === location.pathname ? null : location.pathname,
            )
          }
        >
          <Icon name={menuOpen ? "close" : "menu"} size={22} />
        </button>

        <div
          ref={panelRef}
          id={PANEL_ID}
          className={`nav-panel${menuOpen ? " is-open" : ""}`}
        >
          <ul className="nav-links">
            {links.map((link) => {
              const active = isActiveLink(link.to);
              return (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className={`nav-link${active ? " is-active" : ""}`}
                    aria-current={active ? "page" : undefined}
                    onClick={() => closeMenu()}
                  >
                    <Icon name={link.icon} size={18} />
                    <span>{link.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="nav-actions">
            <ThemeToggle />
            {loading ? (
              <span className="nav-status" role="status">
                Cargando...
              </span>
            ) : usuario ? (
              <>
                <span className="nav-user">
                  <Icon name="users" size={16} />
                  <span>Hola, {usuario.nombre}</span>
                </span>
                <button
                  type="button"
                  className="nav-action-button"
                  onClick={() => void handleLogout()}
                  disabled={loggingOut}
                >
                  <Icon name="logout" size={18} />
                  <span>{loggingOut ? "Cerrando..." : "Cerrar sesión"}</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="nav-action-button nav-action-button--primary"
                onClick={() => closeMenu()}
              >
                <Icon name="login" size={18} />
                <span>Iniciar sesión</span>
              </Link>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
