import { lazy, Suspense, useEffect, useRef } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import AuthProvider from "./context/AuthProvider";
import ThemeProvider from "./context/ThemeProvider";

const LandingPage = lazy(() => import("./pages/LandingPage"));
const Login = lazy(() => import("./pages/Login"));
const Contacto = lazy(() => import("./pages/Contacto"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Estudiantes = lazy(() => import("./pages/Estudiantes"));
const Notas = lazy(() => import("./pages/Notas"));
const Reportes = lazy(() => import("./pages/Reportes"));
const Contactos = lazy(() => import("./pages/Contactos"));
const NotFound = lazy(() => import("./pages/NotFound"));

function RouteFallback() {
  return (
    <div className="container route-fallback-container">
      <div className="state route-fallback" role="status" aria-live="polite">
        <span className="spinner" aria-hidden="true" />
        <p>Cargando página...</p>
      </div>
    </div>
  );
}

function RouteEffects() {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    window.scrollTo(0, 0);
    document.getElementById("main-content")?.focus({ preventScroll: true });
  }, [pathname]);

  return null;
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <Router>
          <AuthProvider>
            <a className="skip-link" href="#main-content">
              Saltar al contenido principal
            </a>
            <RouteEffects />
            <div className="app">
              <Navbar />
              <main id="main-content" className="app-main" tabIndex={-1}>
                <Suspense fallback={<RouteFallback />}>
                  <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/contacto" element={<Contacto />} />
                    <Route element={<ProtectedRoute />}>
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/estudiantes" element={<Estudiantes />} />
                      <Route path="/notas" element={<Notas />} />
                      <Route path="/reportes" element={<Reportes />} />
                      <Route path="/contactos" element={<Contactos />} />
                    </Route>
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Suspense>
              </main>
            </div>
          </AuthProvider>
        </Router>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
