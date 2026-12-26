import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import Contacto from "./Contacto";
import { ApiError, contactosService } from "../services/api";

const renderContacto = () =>
  render(
    <MemoryRouter>
      <Contacto />
    </MemoryRouter>,
  );

const fillValidContact = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText(/^Nombre/), "  Visitante ");
  await user.type(
    screen.getByLabelText(/Correo electrónico/),
    " visitante@example.test ",
  );
  await user.type(screen.getByLabelText(/^Asunto/), " Consulta ");
  await user.type(screen.getByLabelText(/^Mensaje/), " Hola desde la prueba ");
};

describe("Contacto page", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("validates required fields and email format without calling the API", async () => {
    const user = userEvent.setup();
    const create = vi.spyOn(contactosService, "create");
    renderContacto();

    await user.click(screen.getByRole("button", { name: /Enviar mensaje/ }));
    expect(screen.getByText("El nombre es obligatorio.")).toBeInTheDocument();
    expect(
      screen.getByText("El correo electrónico es obligatorio."),
    ).toBeInTheDocument();
    expect(screen.getByText("El asunto es obligatorio.")).toBeInTheDocument();
    expect(screen.getByText("El mensaje es obligatorio.")).toBeInTheDocument();
    expect(create).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/^Nombre/), "Visitante");
    await user.type(screen.getByLabelText(/Correo electrónico/), "mal");
    await user.click(screen.getByRole("button", { name: /Enviar mensaje/ }));
    expect(
      screen.getByText("Ingrese un correo electrónico válido."),
    ).toBeInTheDocument();
  });

  it("submits trimmed data, shows success and resets the form", async () => {
    const user = userEvent.setup();
    const create = vi.spyOn(contactosService, "create").mockResolvedValue({
      data: { message: "Mensaje de contacto registrado correctamente" },
    } as never);
    renderContacto();

    await fillValidContact(user);
    await user.click(screen.getByRole("button", { name: /Enviar mensaje/ }));

    await waitFor(() => expect(create).toHaveBeenCalledTimes(1));
    expect(create).toHaveBeenCalledWith({
      nombre: "Visitante",
      correo: "visitante@example.test",
      asunto: "Consulta",
      mensaje: "Hola desde la prueba",
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Mensaje de contacto registrado correctamente",
    );
    expect(screen.getByLabelText(/^Nombre/)).toHaveValue("");
  });

  it("shows a fallback success message and API errors", async () => {
    const user = userEvent.setup();
    vi.spyOn(contactosService, "create")
      .mockResolvedValueOnce({ data: {} } as never)
      .mockRejectedValueOnce(new ApiError("Demasiados mensajes", 429));
    renderContacto();

    await fillValidContact(user);
    await user.click(screen.getByRole("button", { name: /Enviar mensaje/ }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Mensaje enviado correctamente",
      ),
    );

    await fillValidContact(user);
    await user.click(screen.getByRole("button", { name: /Enviar mensaje/ }));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Demasiados mensajes",
      ),
    );
  });

  it("disables submit while sending", async () => {
    const user = userEvent.setup();
    let resolveCreate: (() => void) | undefined;
    vi.spyOn(contactosService, "create").mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveCreate = () => resolve({ data: { message: "ok" } } as never);
        }),
    );
    renderContacto();

    await fillValidContact(user);
    await user.click(screen.getByRole("button", { name: /Enviar mensaje/ }));

    expect(screen.getByRole("button", { name: /Enviando/ })).toBeDisabled();
    resolveCreate?.();
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: /Enviar mensaje/ }),
      ).toBeEnabled(),
    );
  });
});
