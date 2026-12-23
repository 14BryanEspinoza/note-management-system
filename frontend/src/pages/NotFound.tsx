import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import usePageMeta from "../hooks/usePageMeta";
import "../style/PageContent.css";

function NotFound() {
  usePageMeta({
    title: "Página no encontrada",
    description:
      "La página solicitada no existe o fue movida en el Sistema de Gestión Académica.",
    noIndex: true,
  });

  return (
    <div className="page-content">
      <div className="state not-found">
        <div className="state__icon" aria-hidden="true">
          <Icon name="search" size={26} />
        </div>
        <h1>Página no encontrada</h1>
        <p>
          La página que busca no existe o fue movida. Verifica la dirección o
          regresa al inicio del sistema.
        </p>
        <div className="state__actions">
          <Link to="/" className="btn btn--primary">
            <Icon name="home" size={18} />
            Volver al inicio
          </Link>
          <Link to="/contacto" className="btn btn--secondary">
            <Icon name="mail" size={18} />
            Contacto
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
