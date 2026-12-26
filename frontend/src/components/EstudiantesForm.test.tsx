import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import EstudiantesForm from "./EstudiantesForm";
import type { Estudiante } from "../types";

const fillValidForm = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText(/^Nombre/), "  Ana ");
  await user.type(screen.getByLabelText(/^Apellido/), " Martínez ");
  await user.type(
    screen.getByLabelText(/^Número de identificación/),
    " ID-001 ",
  );
  await user.selectOptions(screen.getByLabelText(/^Año/), "3");
  await user.selectOptions(screen.getByLabelText(/^Trimestre/), "2");
  await user.type(
    screen.getByLabelText(/Correo electrónico/),
    " ana@example.test ",
  );
};

describe("EstudiantesForm", () => {
  it("validates required fields and email format", async () => {
    const user = userEvent.setup();
    render(<EstudiantesForm onSubmit={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Crear estudiante" }));

    expect(screen.getByText("El nombre es obligatorio.")).toBeInTheDocument();
    expect(screen.getByText("El apellido es obligatorio.")).toBeInTheDocument();
    expect(
      screen.getByText("El número de identificación es obligatorio."),
    ).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Revise los campos");
    expect(screen.getByLabelText(/^Nombre/)).toHaveAttribute(
      "aria-invalid",
      "true",
    );

    await user.type(screen.getByLabelText(/^Nombre/), "Ana");
    await user.type(screen.getByLabelText(/^Apellido/), "Pérez");
    await user.type(screen.getByLabelText(/^Número de identificación/), "ID-1");
    await user.type(screen.getByLabelText(/Correo electrónico/), "correo-malo");
    await user.click(screen.getByRole("button", { name: "Crear estudiante" }));

    expect(
      screen.getByText("Ingrese un correo electrónico válido."),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("El nombre es obligatorio."),
    ).not.toBeInTheDocument();
  });

  it("submits a trimmed payload without id or timestamps", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<EstudiantesForm onSubmit={onSubmit} />);

    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: "Crear estudiante" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    const payload = onSubmit.mock.calls[0][0] as Record<string, unknown>;
    expect(payload).toEqual({
      nombre: "Ana",
      apellido: "Martínez",
      numeroIdentificacion: "ID-001",
      anio: 3,
      trimestre: 2,
      correo: "ana@example.test",
    });
    expect(Object.keys(payload).sort()).not.toContain("id");
    expect(Object.keys(payload).sort()).not.toContain("createdAt");
    expect(Object.keys(payload).sort()).not.toContain("updatedAt");
  });

  it("disables submission while the request is pending", async () => {
    const user = userEvent.setup();
    let resolveSubmit: (() => void) | undefined;
    const onSubmit = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveSubmit = resolve;
        }),
    );
    const { container } = render(<EstudiantesForm onSubmit={onSubmit} />);

    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: "Crear estudiante" }));

    const pendingButton = screen.getByRole("button", { name: "Guardando..." });
    expect(pendingButton).toBeDisabled();
    expect(container.querySelector("form")).toHaveAttribute(
      "aria-busy",
      "true",
    );

    resolveSubmit?.();
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Crear estudiante" }),
      ).toBeEnabled(),
    );
  });

  it("prefills edit mode and supports cancelling", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onCancel = vi.fn();
    const estudiante: Estudiante = {
      id: 7,
      nombre: "Luis",
      apellido: "García",
      numeroIdentificacion: "ID-7",
      anio: 4,
      trimestre: 1,
      correo: null,
      createdAt: "2026-01-01",
      updatedAt: "2026-01-02",
    };

    render(
      <EstudiantesForm
        onSubmit={onSubmit}
        estudianteEditar={estudiante}
        onCancel={onCancel}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Editar estudiante" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^Nombre/)).toHaveValue("Luis");
    expect(screen.getByLabelText(/^Año/)).toHaveValue("4");
    expect(screen.getByLabelText(/Correo electrónico/)).toHaveValue("");

    await user.click(screen.getByRole("button", { name: "Cancelar edición" }));
    expect(onCancel).toHaveBeenCalledTimes(1);

    await user.click(
      screen.getByRole("button", { name: "Actualizar estudiante" }),
    );
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toEqual({
      nombre: "Luis",
      apellido: "García",
      numeroIdentificacion: "ID-7",
      anio: 4,
      trimestre: 1,
      correo: "",
    });
  });
});
