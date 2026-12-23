import { Link } from "react-router-dom";
import "../style/LandingPage.css";

function LandingPage() {
  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section id="inicio" className="hero">
        <div className="hero-content">
          <h2>Bienvenido a UNM - Ricardo Morales Avilés</h2>
          <p>Formando profesionales con excelencia académica</p>
          <div className="hero-actions">
            <Link to="/login" className="btn-principal">
              Iniciar sesión
            </Link>
            <Link to="/contacto" className="btn-secundario">
              Contáctanos
            </Link>
          </div>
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
              <h4>Gestión de Estudiantes</h4>
              <p>
                Registro completo de estudiantes con información básica y
                académica
              </p>
            </div>
            <div className="caracteristica-card">
              <h4>Registro de Notas</h4>
              <p>Sistema intuitivo para ingresar y gestionar calificaciones</p>
            </div>
            <div className="caracteristica-card">
              <h4>Reportes</h4>
              <p>Análisis detallados del desempeño académico estudiantil</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contacto CTA */}
      <section className="contacto-cta">
        <div className="container">
          <h2>¿Tienes preguntas o sugerencias?</h2>
          <p>
            Escríbenos a través de nuestro formulario de contacto y te
            responderemos a la brevedad.
          </p>
          <Link to="/contacto" className="btn-principal">
            Enviar mensaje
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <h2>Después Del Primer Paso, No Pararemos De Andar Jamas</h2>
        <p>
          &copy; 2026 UNM Ricardo Morales Avilés. Todos los derechos reservados.
        </p>
      </footer>
    </div>
  );
}

export default LandingPage;
