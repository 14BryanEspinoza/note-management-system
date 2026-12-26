import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import Login from "./Login";
import { AuthContext, type AuthContextValue } from "../context/AuthContext";
import { ApiError } from "../services/api";
import type { Usuario } from "../types";

function LocationProbe() {
  const location = useLocation();
  return <span data-testid="location">{location.pathname}</span>;
}

const defaultAuth: AuthContextValue = {
  usuario: null,
  token: null,
  loading: false,
  sessionExpired: false,
  login: vi.fn(),
  logout: vi.fn(),
};

const renderLogin = (
  auth: Partial<AuthContextValue> = {},
  initialEntry: string | { pathname: string; state?: unknown } = "/login",
) =>
  render(
    <AuthContext.Provider value={{ ...defaultAuth, ...auth }}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route
            path="/login"
            element={
              <>
                <Login />
                <LocationProbe />
              </>
            }
          />
          <Route path="*" element={<LocationProbe />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );

describe("Login page", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders metadata and validates empty credentials", async () => {
    const user = userEvent.setup();
    renderLogin();

    expect(document.title).toBe("Iniciar sesión | UNM Ricardo Morales Avilés");
    expect(
      document.head
        .querySelector('meta[name="robots"]')
        ?.getAttribute("content"),
    ).toBe("noindex, nofollow");

    await user.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Ingrese su usuario y contraseña.",
    );
    expect(screen.getByLabelText(/^Usuario/)).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("shows API errors and keeps the form usable", async () => {
    const user = userEvent.setup();
    const login = vi
      .fn()
      .mockRejectedValue(new ApiError("Credenciales incorrectas", 401));
    renderLogin({ login });

    await user.type(screen.getByLabelText(/^Usuario/), " admin ");
    await user.type(screen.getByLabelText(/^Contraseña/), "mal");
    await user.click(screen.getByRole("button", { name: "Ingresar" }));

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Credenciales incorrectas",
      ),
    );
    expect(login).toHaveBeenCalledWith({ usuario: "admin", password: "mal" });
    expect(screen.getByRole("button", { name: "Ingresar" })).toBeEnabled();
  });

  it("disables the submit button while logging in and redirects safely", async () => {
    const user = userEvent.setup();
    let resolveLogin: ((usuario: Usuario) => void) | undefined;
    const login = vi.fn(
      () =>
        new Promise<Usuario>((resolve) => {
          resolveLogin = resolve;
        }),
    );
    renderLogin(
      { login },
      {
        pathname: "/login",
        state: { from: "/estudiantes?tab=1" },
      },
    );

    await user.type(screen.getByLabelText(/^Usuario/), "admin");
    await user.type(screen.getByLabelText(/^Contraseña/), "admin123");
    await user.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(
      screen.getByRole("button", { name: "Ingresando..." }),
    ).toBeDisabled();
    resolveLogin?.({ id: 1, nombre: "Administrador", usuario: "admin" });

    await waitFor(() =>
      expect(screen.getByTestId("location")).toHaveTextContent("/estudiantes"),
    );
  });

  it("ignores unsafe redirect targets and falls back to dashboard", async () => {
    const user = userEvent.setup();
    const login = vi.fn().mockResolvedValue(undefined);
    renderLogin(
      { login },
      {
        pathname: "/login",
        state: { from: "//evil.example/path" },
      },
    );

    await user.type(screen.getByLabelText(/^Usuario/), "admin");
    await user.type(screen.getByLabelText(/^Contraseña/), "admin123");
    await user.click(screen.getByRole("button", { name: "Ingresar" }));

    await waitFor(() =>
      expect(screen.getByTestId("location")).toHaveTextContent("/dashboard"),
    );
  });

  it("redirects authenticated users and handles loading and expiration states", () => {
    const { unmount } = renderLogin({
      usuario: { id: 1, nombre: "Admin", usuario: "admin" },
      token: "token",
    });
    expect(screen.getByTestId("location")).toHaveTextContent("/dashboard");
    unmount();

    const loadingView = renderLogin({ loading: true });
    expect(screen.getByText("Validando sesión...")).toBeInTheDocument();
    loadingView.unmount();

    renderLogin({ sessionExpired: true });
    expect(screen.getByText(/Tu sesión ha expirado/)).toBeInTheDocument();
  });
});
