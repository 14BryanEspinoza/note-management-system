import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute() {
  const { usuario, token, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="container route-fallback-container">
        <div className="state route-fallback" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <p>Validando sesión...</p>
        </div>
      </div>
    );
  }

  if (!usuario || !token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
