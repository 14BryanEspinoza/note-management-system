import { Link } from "react-router-dom";
import bibliotecaImg from "../assets/biblioteca.jpg";
import campusImg from "../assets/campus.jpg";
import logo from "../assets/logo.png";
import Icon, { type IconName } from "../components/Icon";
import usePageMeta from "../hooks/usePageMeta";
import "../style/LandingPage.css";

interface Feature {
  icon: IconName;
  title: string;
  description: string;
}

const FEATURES: Feature[] = [
  {
    icon: "students",
    title: "Gestión de estudiantes",
    description:
      "Registro completo con búsqueda, filtros por año y trimestre, y validación de datos.",
  },
  {
    icon: "notes",
    title: "Registro de notas",
    description:
      "Calificaciones de 0 a 100 organizadas por estudiante y materia, con edición y borrado seguro.",
  },
  {
    icon: "reports",
    title: "Reportes y estadísticas",
    description:
      "Promedios, mejor y peor calificación, gráfico de desempeño y exportación a CSV.",
  },
  {
    icon: "inbox",
    title: "Mensajes de contacto",
    description:
      "Formulario público para consultas y bandeja administrativa protegida por sesión.",
  },
];

const STATS = [
  { value: "1–5", label: "Años académicos" },
  { value: "3", label: "Trimestres" },
  { value: "4", label: "Materias base" },
  { value: "CSV", label: "Exportación" },
];

const STEPS = [
  {
    title: "Inicia sesión",
    description:
      "Accede con tu usuario institucional para entrar al panel administrativo.",
  },
  {
    title: "Registra la información",
    description:
      "Crea estudiantes, asigna notas y mantén los datos académicos al día.",
  },
  {
    title: "Analiza y comparte",
    description:
      "Consulta reportes, imprime en PDF o exporta la tabla de desempeño en CSV.",
  },
];

const TELEPHONE = "+505 2298-8580";
const TELEPHONE_HREF = "tel:+50522988580";

function LandingPage() {
  usePageMeta({
    title: "Inicio",
    description:
      "Sistema de Gestión Académica de la UNM Ricardo Morales Avilés: registra estudiantes, gestiona calificaciones y consulta reportes de desempeño.",
  });

  return (
    <div className="landing-page">
      <section id="inicio" className="hero" aria-labelledby="hero-title">
        <div className="container hero__inner fade-up">
          <p className="hero__badge">
            <Icon name="building" size={16} />
            Plataforma institucional 2026
          </p>
          <h1 id="hero-title">Bienvenido a la UNM Ricardo Morales Avilés</h1>
          <p className="hero__lead">
            Sistema de Gestión Académica para registrar estudiantes, administrar
            calificaciones y analizar el desempeño académico en un solo lugar.
            Formando profesionales con excelencia académica.
          </p>
          <div className="hero__actions">
            <Link to="/login" className="btn btn--hero-primary">
              <Icon name="login" size={18} />
              Iniciar sesión
            </Link>
            <Link to="/contacto" className="btn btn--hero-outline">
              <Icon name="mail" size={18} />
              Contáctanos
            </Link>
          </div>
          <ul className="hero__stats">
            {STATS.map((stat) => (
              <li key={stat.label} className="hero__stat">
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="acerca" className="section" aria-labelledby="acerca-title">
        <div className="container">
          <header className="section-heading">
            <span className="eyebrow">Institucional</span>
            <h2 id="acerca-title">Acerca de Nosotros</h2>
            <p>
              Conoce la identidad de la universidad y los datos de contacto de
              la institución.
            </p>
          </header>

          <div className="grid grid--2">
            <article className="card">
              <div className="card__icon" aria-hidden="true">
                <Icon name="shield" size={24} />
              </div>
              <h3>Nuestra Misión</h3>
              <p>
                Formar profesionales integrales con competencias científicas,
                técnicas y compromiso social humanístico; generar conocimientos
                desde una perspectiva multi, inter y transdisciplinaria en
                correspondencia con las demandas de las personas, las familias y
                las comunidades del país.
              </p>
            </article>

            <article className="card">
              <div className="card__icon" aria-hidden="true">
                <Icon name="users" size={24} />
              </div>
              <h3>Nuestra Visión</h3>
              <p>
                Ser una Universidad pública acreditada, de referencia nacional
                en la formación de profesionales de pregrado, grado y posgrado,
                sustentada en los principios éticos y en un modelo educativo
                centrado en la persona, la familia y la comunidad.
              </p>
            </article>
          </div>

          <div className="institution-panel">
            <div className="institution-panel__content">
              <h3>Datos de Contacto</h3>
              <ul className="contact-list">
                <li>
                  <span className="contact-list__icon" aria-hidden="true">
                    <Icon name="mapPin" size={20} />
                  </span>
                  <span>
                    <strong>Ubicación:</strong> VQ76+P3M, Diriamba, Carazo –
                    Nicaragua
                  </span>
                </li>
                <li>
                  <span className="contact-list__icon" aria-hidden="true">
                    <Icon name="phone" size={20} />
                  </span>
                  <span>
                    <strong>Teléfono:</strong>{" "}
                    <a href={TELEPHONE_HREF}>{TELEPHONE}</a>
                  </span>
                </li>
                <li>
                  <span className="contact-list__icon" aria-hidden="true">
                    <Icon name="calendar" size={20} />
                  </span>
                  <span>
                    <strong>Años de fundación:</strong> 4 años
                  </span>
                </li>
              </ul>
            </div>

            <div className="institution-gallery">
              <figure>
                <img
                  src={campusImg}
                  alt="Campus de la UNM Ricardo Morales Avilés en Diriamba"
                  width={454}
                  height={194}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>
                  Campus universitario en Diriamba, Carazo
                </figcaption>
              </figure>
              <figure>
                <img
                  src={bibliotecaImg}
                  alt="Espacio de estudio de la biblioteca universitaria"
                  width={420}
                  height={562}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>
                  Espacios para el estudio y la investigación
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      <section
        id="sistema"
        className="section section--alt"
        aria-labelledby="sistema-title"
      >
        <div className="container">
          <header className="section-heading">
            <span className="eyebrow">Sistema</span>
            <h2 id="sistema-title">Características del Sistema</h2>
            <p>
              Herramientas pensadas para el trabajo académico diario, con una
              interfaz accesible y adaptable a cualquier pantalla.
            </p>
          </header>

          <div className="grid grid--2">
            {FEATURES.map((feature) => (
              <article key={feature.title} className="card">
                <div className="card__icon" aria-hidden="true">
                  <Icon name={feature.icon} size={24} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="pasos-title">
        <div className="container">
          <header className="section-heading">
            <span className="eyebrow">Comenzar</span>
            <h2 id="pasos-title">¿Cómo funciona?</h2>
            <p>Tres pasos para pasar del registro al análisis académico.</p>
          </header>

          <ol className="steps">
            {STEPS.map((step, index) => (
              <li key={step.title} className="step">
                <span className="step__number" aria-hidden="true">
                  {index + 1}
                </span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="contacto-cta" aria-labelledby="cta-title">
        <div className="container contacto-cta__inner">
          <div>
            <h2 id="cta-title">¿Tienes preguntas o sugerencias?</h2>
            <p>
              Escríbenos a través de nuestro formulario de contacto y te
              responderemos a la brevedad.
            </p>
          </div>
          <Link to="/contacto" className="btn btn--hero-primary">
            Enviar mensaje
            <Icon name="arrowRight" size={18} />
          </Link>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <div className="footer-brand">
            <img
              src={logo}
              alt=""
              width={32}
              height={46}
              loading="lazy"
              decoding="async"
            />
            <div>
              <strong>UNM Ricardo Morales Avilés</strong>
              <span>Sistema de Gestión Académica</span>
            </div>
          </div>
          <p className="site-footer__motto">
            Después del primer paso, no pararemos de andar jamás.
          </p>
          <p className="site-footer__copy">
            &copy; 2026 UNM Ricardo Morales Avilés. Todos los derechos
            reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
