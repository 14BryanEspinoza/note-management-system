import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import ProtectedRoute from "./ProtectedRoute";
import { AuthContext, type AuthContextValue } from "../context/AuthContext";

function LocationProbe() {
  const location = useLocation();
  return (
    <span data-testid="location">
      {location.pathname}|{JSON.stringify(location.state)}
    </span>
  );
}

const renderRoute = (auth: Partial<AuthContextValue>) => {
  const value: AuthContextValue = {
    usuario: null,
    token: null,
    loading: false,
    sessionExpired: false,
    login: vi.fn(),
    logout: vi.fn(),
    ...auth,
  };
  return render(
    <AuthContext.Provider value={value}>
      <MemoryRouter initialEntries={["/privada"]}>
        <Routes>
          <Route
            path="/login"
            element={
              <>
                <div>Login page</div>
                <LocationProbe />
              </>
            }
          />
          <Route element={<ProtectedRoute />}>
            <Route path="/privada" element={<div>Contenido privado</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
};

describe("ProtectedRoute", () => {
  it("shows a loading state while the session is validated", () => {
    renderRoute({ loading: true });
    expect(screen.getByRole("status")).toHaveTextContent("Validando sesión...");
  });

  it("redirects unauthenticated users to login preserving the origin", () => {
    renderRoute({ usuario: null, token: null });
    expect(screen.getByText("Login page")).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent(
      '/login|{"from":"/privada"}',
    );
  });

  it("renders the nested route for authenticated users", () => {
    renderRoute({
      usuario: { id: 1, nombre: "Admin", usuario: "admin" },
      token: "token",
    });
    expect(screen.getByText("Contenido privado")).toBeInTheDocument();
  });
});
