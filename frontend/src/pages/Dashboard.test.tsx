import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import Dashboard from "./Dashboard";
import { AuthContext, type AuthContextValue } from "../context/AuthContext";
import { ApiError, reportesService } from "../services/api";
import type { Estadisticas } from "../types";

const stats: Estadisticas = {
  totalEstudiantes: 5,
  totalNotas: 15,
  promedioGeneral: 78.5,
  mejorCalificacion: 95,
  peorCalificacion: 48,
  estudiantesPorDebajo60: 1,
};

const auth: AuthContextValue = {
  usuario: { id: 1, nombre: "Admin", usuario: "admin" },
  token: "token",
  loading: false,
  sessionExpired: false,
  login: vi.fn(),
  logout: vi.fn(),
};

const renderDashboard = () =>
  render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    </AuthContext.Provider>,
  );

describe("Dashboard page", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("loads statistics and displays the greeting and quick actions", async () => {
    vi.spyOn(reportesService, "getEstadisticas").mockResolvedValue({
      data: stats,
    } as never);

    renderDashboard();

    expect(screen.getByText("Cargando estadísticas...")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByText(/Hola, Admin\./)).toBeInTheDocument(),
    );
    expect(screen.getByText("78.5")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Gestión de Estudiantes/ }),
    ).toHaveAttribute("href", "/estudiantes");
  });

  it("shows an error with retry and can recover", async () => {
    const user = userEvent.setup();
    const getEstadisticas = vi
      .spyOn(reportesService, "getEstadisticas")
      .mockRejectedValueOnce(new ApiError("Servidor caído", 500))
      .mockResolvedValueOnce({ data: stats } as never);

    renderDashboard();

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("Servidor caído"),
    );
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    await waitFor(() => expect(screen.getByText("78.5")).toBeInTheDocument());
    expect(getEstadisticas).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("handles missing statistics gracefully", async () => {
    vi.spyOn(reportesService, "getEstadisticas").mockResolvedValue({
      data: null,
    } as never);

    renderDashboard();

    await waitFor(() =>
      expect(
        screen.getByText("No hay estadísticas disponibles por el momento."),
      ).toBeInTheDocument(),
    );
  });
});
