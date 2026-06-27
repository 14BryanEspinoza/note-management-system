import { Link } from "react-router-dom";
import "../style/LandingPage.css";

function LandingPage() {
  return (
    <div className="landing-page">
      {/* Header */}
      <header className="header">
        <nav className="navbar">
          <div className="nav-container">
            <h1 className="logo">UNM Ricardo Morales Avilés</h1>
            <ul className="nav-links">
              <li>
                <a href="#inicio">Inicio</a>
              </li>
              <li>
                <a href="#acerca">Acerca de</a>
              </li>
              <li>
                <a href="#contacto">Contacto</a>
              </li>
              <li>
                <Link to="/dashboard" className="btn-acceder">
                  Acceder
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section id="inicio" className="hero">
        <div className="hero-content">
          <h2>Bienvenido a UNM Ricardo Morales Avilés</h2>
          <p>Formando profesionales con excelencia académica</p>
          <Link to="/dashboard" className="btn-principal">
            Ingresar al Sistema
          </Link>
        </div>
      </section>

      {/* Acerca de */}
      <section id="acerca" className="acerca-de">
        <div className="container">
          <h2>Acerca de Nosotros</h2>

          <div className="info-grid">
            <div className="info-card">
              <h3>Nuestra Misión</h3>
              <p>
                Formar profesionales integrales con competencias científicas,
                técnicas y compromiso social humanístico; generar conocimientos
                desde una perspectiva multi, inter y transdiciplinaria en
                correspondencia con las demandas de las personas, a las familias
                y comunidades del País.
              </p>
            </div>

            <div className="info-card">
              <h3>Nuestra Visión</h3>
              <p>
                Ser una Universidad pública acreditada, de referencia nacional
                en la formación de profesionales de pregrado, grado y posgrado,
                sustentada en los principios éticos y en un modelo educativo
                centrado en la persona, la familia y la comunidad.
              </p>
            </div>
          </div>

          <div className="datos-colegio">
            <h3>Datos de Contacto</h3>
            <ul>
              <li>
                <strong>Ubicación:</strong> VQ76+P3M, Diriamba, Carazo –
                Nicaragua
              </li>
              <li>
                <strong>Teléfono:</strong> +505 2298-8580
              </li>
              <li>
                <strong>Lema:</strong> "Después del primer paso, no pararemos de
                andar jamas"
              </li>
              <li>
                <strong>Años de Fundación:</strong> 4 años
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Características */}
      <section className="caracteristicas">
        <div className="container">
          <h2>Características del Sistema</h2>
          <div className="caracteristicas-grid">
            <div className="caracteristica-card">
              <h4>👥 Gestión de Estudiantes</h4>
              <p>
                Registro completo de estudiantes con información básica y
                académica
              </p>
            </div>
            <div className="caracteristica-card">
              <h4>📝 Registro de Notas</h4>
              <p>Sistema intuitivo para ingresar y gestionar calificaciones</p>
            </div>
            <div className="caracteristica-card">
              <h4>📊 Reportes</h4>
              <p>Análisis detallados del desempeño académico estudiantil</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>
          &copy; 2026 UNM Ricardo Morales Avilés. Todos los derechos reservados.
        </p>
      </footer>
    </div>
  );
}

export default LandingPage;
