import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import Navbar from "./Navbar";
import { AuthContext, type AuthContextValue } from "../context/AuthContext";
import ThemeProvider from "../context/ThemeProvider";

interface MediaState {
  dark: boolean;
  desktop: boolean;
  listeners: Map<string, Set<(event: MediaQueryListEvent) => void>>;
}

const installMatchMedia = (
  initial: { dark?: boolean; desktop?: boolean } = {},
) => {
  const state: MediaState = {
    dark: initial.dark ?? false,
    desktop: initial.desktop ?? false,
    listeners: new Map(),
  };
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => {
      const key = query.includes("dark") ? "dark" : "desktop";
      return {
        matches: state[key],
        media: query,
        addEventListener: (
          _event: string,
          callback: (event: MediaQueryListEvent) => void,
        ) => {
          const set = state.listeners.get(key) ?? new Set();
          set.add(callback);
          state.listeners.set(key, set);
        },
        removeEventListener: (
          _event: string,
          callback: (event: MediaQueryListEvent) => void,
        ) => {
          state.listeners.get(key)?.delete(callback);
        },
      };
    }),
  );
  const emit = (key: "dark" | "desktop", matches: boolean) => {
    state[key] = matches;
    state.listeners
      .get(key)
      ?.forEach((listener) => listener({ matches } as MediaQueryListEvent));
  };
  return { state, emit };
};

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
  logout: vi.fn().mockResolvedValue(undefined),
};

const renderNavbar = (
  auth: Partial<AuthContextValue> = {},
  initialPath = "/",
) =>
  render(
    <ThemeProvider>
      <AuthContext.Provider value={{ ...defaultAuth, ...auth }}>
        <MemoryRouter initialEntries={[initialPath]}>
          <Navbar />
          <Routes>
            <Route path="*" element={<LocationProbe />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </ThemeProvider>,
  );

describe("Navbar", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("shows public links and active state when logged out", () => {
    installMatchMedia();
    renderNavbar();

    expect(screen.getByRole("link", { name: /Inicio/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: /Contacto/ })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Iniciar sesión/ }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /Dashboard/ }),
    ).not.toBeInTheDocument();
  });

  it("shows private links, user greeting and logs out", async () => {
    installMatchMedia();
    const user = userEvent.setup();
    const logout = vi.fn().mockResolvedValue(undefined);
    renderNavbar(
      {
        usuario: { id: 1, nombre: "Admin", usuario: "admin" },
        token: "token",
        logout,
      },
      "/estudiantes",
    );

    expect(screen.getByRole("link", { name: /Estudiantes/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByText("Hola, Admin")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Cerrar sesión/ }));
    expect(logout).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(screen.getByTestId("location")).toHaveTextContent("/"),
    );
  });

  it("shows loading state during session validation", () => {
    installMatchMedia();
    renderNavbar({ loading: true });
    expect(screen.getByText("Cargando...")).toBeInTheDocument();
  });

  it("opens and closes the mobile menu with focus management", async () => {
    const { emit } = installMatchMedia();
    const user = userEvent.setup();
    renderNavbar();

    const toggle = screen.getByRole("button", {
      name: "Abrir menú de navegación",
    });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAccessibleName("Cerrar menú de navegación");
    expect(screen.getByRole("link", { name: /Inicio/ })).toHaveFocus();
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
    expect(document.body.style.overflow).toBe("");

    await user.click(toggle);
    act(() => emit("desktop", true));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("closes the mobile menu when navigating and toggles the theme", async () => {
    installMatchMedia();
    const user = userEvent.setup();
    renderNavbar();

    await user.click(
      screen.getByRole("button", { name: "Abrir menú de navegación" }),
    );
    await user.click(screen.getByRole("link", { name: /Contacto/ }));
    expect(
      screen.getByRole("button", { name: "Abrir menú de navegación" }),
    ).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByTestId("location")).toHaveTextContent("/contacto");

    const themeToggle = screen.getByRole("button", { name: "Modo oscuro" });
    expect(themeToggle).toHaveAttribute("aria-pressed", "false");
    await user.click(themeToggle);
    expect(themeToggle).toHaveAttribute("aria-pressed", "true");
  });
});
