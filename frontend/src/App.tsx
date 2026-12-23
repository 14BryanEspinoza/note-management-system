import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import AuthProvider from "./context/AuthProvider";
import "./App.css";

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
    <div className="page-content" role="status" aria-live="polite">
      <p>Cargando página...</p>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <AuthProvider>
          <div className="app">
            <Navbar />
            <main>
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
    </ErrorBoundary>
  );
}

export default App;
