import { Link } from "react-router-dom";
import "../style/Navbar.css";

function Navbar() {
  return (
    <nav className="navbar-main">
      <div className="nav-brand">
        <h1>📚 UNM - Sistema de Notas</h1>
      </div>
      <ul className="nav-menu">
        <li>
          <Link to="/">Inicio</Link>
        </li>
        <li>
          <Link to="/dashboard">Dashboard</Link>
        </li>
        <li>
          <Link to="/estudiantes">Estudiantes</Link>
        </li>
        <li>
          <Link to="/notas">Notas</Link>
        </li>
        <li>
          <Link to="/reportes">Reportes</Link>
        </li>
      </ul>
    </nav>
  );
}

export default Navbar;
