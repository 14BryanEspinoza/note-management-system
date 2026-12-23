import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute() {
  const { usuario, token, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="page-content" role="status" aria-live="polite">
        <p>Validando sesión...</p>
      </div>
    );
  }

  if (!usuario || !token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
