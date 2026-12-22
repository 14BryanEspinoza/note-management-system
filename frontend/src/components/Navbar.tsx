import { Link } from "react-router-dom";
import logo from "../assets/logo.png";
import "../style/Navbar.css";

function Navbar() {
  return (
    <nav className="navbar-main">
      <div className="nav-brand">
        <img src={logo} alt="Logo de la UNM Ricardo Morales Avilés" />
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
