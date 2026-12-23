import { Link } from "react-router-dom";
import "../style/PageContent.css";

function NotFound() {
  return (
    <div className="page-content">
      <h1>Página no encontrada</h1>
      <div className="alert-info" role="status">
        La página que busca no existe o fue movida.
      </div>
      <Link to="/" className="btn-inline">
        Volver al inicio
      </Link>
    </div>
  );
}

export default NotFound;
