import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import Contactos from "./Contactos";
import { ApiError, contactosService } from "../services/api";
import type { Contacto } from "../types";

const contactos: Contacto[] = [
  {
    id: 1,
    nombre: "Visitante",
    correo: "visitante@example.test",
    asunto: "Consulta general",
    mensaje: "Necesito información.",
    createdAt: "2026-02-10T12:00:00.000Z",
  },
  {
    id: 2,
    nombre: "Otro",
    correo: "otro@example.test",
    asunto: "Fecha inválida",
    mensaje: "Mensaje dos.",
    createdAt: "fecha-invalida",
  },
];

describe("Contactos page", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders messages, handles invalid dates and deletes with confirmation", async () => {
    const user = userEvent.setup();
    const getAll = vi
      .spyOn(contactosService, "getAll")
      .mockResolvedValueOnce({ data: contactos } as never)
      .mockResolvedValueOnce({ data: [contactos[1]] } as never);
    const remove = vi
      .spyOn(contactosService, "delete")
      .mockResolvedValue({ data: { message: "ok" } } as never);

    render(<Contactos />);

    expect(
      screen.getByText("Cargando mensajes de contacto..."),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByText("Consulta general")).toBeInTheDocument(),
    );
    expect(screen.getByText("2 mensajes recibidos.")).toBeInTheDocument();
    expect(screen.getByText("Fecha no disponible")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: "Eliminar mensaje de Visitante con asunto Consulta general",
      }),
    );
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: "Eliminar mensaje de Visitante con asunto Consulta general",
      }),
    );
    await user.click(screen.getByRole("button", { name: "Eliminar mensaje" }));

    await waitFor(() => expect(remove).toHaveBeenCalledWith(1));
    await waitFor(() =>
      expect(
        screen.getByText("Mensaje de contacto eliminado correctamente."),
      ).toBeInTheDocument(),
    );
    expect(screen.getByText("1 mensaje recibido.")).toBeInTheDocument();
    expect(getAll).toHaveBeenCalledTimes(2);
  });

  it("shows the empty state", async () => {
    vi.spyOn(contactosService, "getAll").mockResolvedValue({
      data: [],
    } as never);
    render(<Contactos />);

    await waitFor(() =>
      expect(
        screen.getByText("No hay mensajes de contacto registrados"),
      ).toBeInTheDocument(),
    );
  });

  it("shows load errors with retry and delete errors", async () => {
    const user = userEvent.setup();
    vi.spyOn(contactosService, "getAll")
      .mockRejectedValueOnce(new ApiError("Error al cargar", 500))
      .mockResolvedValueOnce({ data: [contactos[0]] } as never);
    vi.spyOn(contactosService, "delete").mockRejectedValueOnce(
      new ApiError("No se pudo borrar", 500),
    );
    render(<Contactos />);

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("Error al cargar"),
    );
    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    await waitFor(() =>
      expect(screen.getByText("Consulta general")).toBeInTheDocument(),
    );

    await user.click(
      screen.getByRole("button", {
        name: "Eliminar mensaje de Visitante con asunto Consulta general",
      }),
    );
    await user.click(screen.getByRole("button", { name: "Eliminar mensaje" }));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("No se pudo borrar"),
    );
  });
});
