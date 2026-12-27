import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error("Error no controlado en la interfaz:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container route-fallback-container">
          <div className="state state--error" role="alert">
            <p className="state__title">
              Ocurrió un error inesperado al mostrar la aplicación
            </p>
            <p>Recargue la página para intentarlo nuevamente.</p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => window.location.reload()}
            >
              Recargar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
