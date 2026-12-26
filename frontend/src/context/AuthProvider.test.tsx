import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import AuthProvider from "./AuthProvider";
import { useAuth } from "./AuthContext";
import { authService } from "../services/api";
import { AUTH_EXPIRED_EVENT, saveAuthSession } from "../services/authStorage";

const storedUser = { id: 1, nombre: "Admin", usuario: "admin" };

function Probe() {
  const { usuario, token, loading, sessionExpired, login, logout } = useAuth();
  return (
    <div>
      <span data-testid="usuario">{usuario ? usuario.nombre : "none"}</span>
      <span data-testid="token">{token ?? "none"}</span>
      <span data-testid="loading">{String(loading)}</span>
      <span data-testid="expired">{String(sessionExpired)}</span>
      <button
        type="button"
        onClick={() => void login({ usuario: "admin", password: "admin123" })}
      >
        login
      </button>
      <button type="button" onClick={() => void logout()}>
        logout
      </button>
    </div>
  );
}

function LocationProbe() {
  const location = useLocation();
  return (
    <span data-testid="location">
      {location.pathname}|{JSON.stringify(location.state)}
    </span>
  );
}

const renderProvider = (initialPath = "/") =>
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <Routes>
          <Route
            path="*"
            element={
              <>
                <Probe />
                <LocationProbe />
              </>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );

describe("AuthProvider", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("starts logged out without a stored session", () => {
    const getSesion = vi.spyOn(authService, "getSesion");
    renderProvider();

    expect(screen.getByTestId("usuario")).toHaveTextContent("none");
    expect(screen.getByTestId("token")).toHaveTextContent("none");
    expect(screen.getByTestId("loading")).toHaveTextContent("false");
    expect(getSesion).not.toHaveBeenCalled();
  });

  it("revalidates a persisted session against the server", async () => {
    saveAuthSession("stored-token", storedUser);
    vi.spyOn(authService, "getSesion").mockResolvedValue({
      data: {
        usuario: { id: 1, nombre: "Admin Revalidado", usuario: "admin" },
        sesion: { expiraAt: new Date(Date.now() + 60_000).toISOString() },
      },
    } as never);

    renderProvider();

    expect(screen.getByTestId("loading")).toHaveTextContent("true");
    await waitFor(() =>
      expect(screen.getByTestId("loading")).toHaveTextContent("false"),
    );
    expect(screen.getByTestId("usuario")).toHaveTextContent("Admin Revalidado");
    expect(
      JSON.parse(
        window.localStorage.getItem("note-management.auth.user") ?? "{}",
      ).nombre,
    ).toBe("Admin Revalidado");
  });

  it("clears an invalid persisted session when revalidation fails", async () => {
    saveAuthSession("stored-token", storedUser);
    vi.spyOn(authService, "getSesion").mockRejectedValue(new Error("401"));

    renderProvider();

    await waitFor(() =>
      expect(screen.getByTestId("loading")).toHaveTextContent("false"),
    );
    expect(screen.getByTestId("usuario")).toHaveTextContent("none");
    expect(screen.getByTestId("token")).toHaveTextContent("none");
    expect(
      window.localStorage.getItem("note-management.auth.token"),
    ).toBeNull();
  });

  it("logs in, persists the session and logs out", async () => {
    const user = userEvent.setup();
    vi.spyOn(authService, "login").mockResolvedValue({
      data: { token: "new-token", usuario: storedUser },
    } as never);
    vi.spyOn(authService, "logout").mockResolvedValue({ data: {} } as never);

    renderProvider();
    await user.click(screen.getByRole("button", { name: "login" }));

    await waitFor(() =>
      expect(screen.getByTestId("usuario")).toHaveTextContent("Admin"),
    );
    expect(screen.getByTestId("token")).toHaveTextContent("new-token");
    expect(window.localStorage.getItem("note-management.auth.token")).toBe(
      "new-token",
    );

    await user.click(screen.getByRole("button", { name: "logout" }));
    await waitFor(() =>
      expect(screen.getByTestId("usuario")).toHaveTextContent("none"),
    );
    expect(
      window.localStorage.getItem("note-management.auth.token"),
    ).toBeNull();
    expect(authService.logout).toHaveBeenCalled();
  });

  it("clears the local session even when logout fails", async () => {
    const user = userEvent.setup();
    saveAuthSession("stored-token", storedUser);
    vi.spyOn(authService, "getSesion").mockResolvedValue({
      data: {
        usuario: storedUser,
        sesion: { expiraAt: new Date(Date.now() + 60_000).toISOString() },
      },
    } as never);
    vi.spyOn(authService, "logout").mockRejectedValue(new Error("network"));

    renderProvider();
    await waitFor(() =>
      expect(screen.getByTestId("loading")).toHaveTextContent("false"),
    );
    await user.click(screen.getByRole("button", { name: "logout" }));

    await waitFor(() =>
      expect(screen.getByTestId("usuario")).toHaveTextContent("none"),
    );
    expect(
      window.localStorage.getItem("note-management.auth.token"),
    ).toBeNull();
  });

  it("redirects to login when the session expires on a protected route", async () => {
    saveAuthSession("stored-token", storedUser);
    vi.spyOn(authService, "getSesion").mockResolvedValue({
      data: {
        usuario: storedUser,
        sesion: { expiraAt: new Date(Date.now() + 60_000).toISOString() },
      },
    } as never);

    renderProvider("/estudiantes");
    await waitFor(() =>
      expect(screen.getByTestId("loading")).toHaveTextContent("false"),
    );

    act(() => {
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    });

    await waitFor(() =>
      expect(screen.getByTestId("location")).toHaveTextContent(
        '/login|{"from":"/estudiantes"}',
      ),
    );
    expect(screen.getByTestId("expired")).toHaveTextContent("true");
    expect(screen.getByTestId("usuario")).toHaveTextContent("none");
  });

  it("keeps public pages usable when a stored session expires", async () => {
    saveAuthSession("stored-token", storedUser);
    vi.spyOn(authService, "getSesion").mockResolvedValue({
      data: {
        usuario: storedUser,
        sesion: { expiraAt: new Date(Date.now() + 60_000).toISOString() },
      },
    } as never);

    renderProvider("/");
    await waitFor(() =>
      expect(screen.getByTestId("loading")).toHaveTextContent("false"),
    );

    act(() => {
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    });

    expect(screen.getByTestId("location")).toHaveTextContent("/|null");
    expect(screen.getByTestId("expired")).toHaveTextContent("false");
    expect(screen.getByTestId("usuario")).toHaveTextContent("none");
  });

  it("logs out automatically when the session expiration time arrives", async () => {
    saveAuthSession("stored-token", storedUser);
    vi.spyOn(authService, "getSesion").mockResolvedValue({
      data: {
        usuario: storedUser,
        sesion: { expiraAt: new Date(Date.now() + 40).toISOString() },
      },
    } as never);

    renderProvider("/");

    await waitFor(
      () => expect(screen.getByTestId("usuario")).toHaveTextContent("none"),
      { timeout: 1500 },
    );
    expect(screen.getByTestId("expired")).toHaveTextContent("true");
  });
});
