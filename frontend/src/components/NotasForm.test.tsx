import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import NotasForm from "./NotasForm";
import type { Estudiante, Nota } from "../types";

const estudiantes: Estudiante[] = [
  {
    id: 1,
    nombre: "Ana",
    apellido: "Martínez",
    numeroIdentificacion: "ID-1",
    anio: 3,
    trimestre: 1,
  },
];

describe("NotasForm", () => {
  it("disables the form when there are no students", () => {
    render(<NotasForm onSubmit={vi.fn()} estudiantes={[]} />);

    expect(
      screen.getByText(/Primero debe registrar al menos un estudiante/),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^Estudiante/)).toBeDisabled();
    expect(screen.getByRole("button", { name: "Crear nota" })).toBeDisabled();
  });

  it("validates required fields and grade range", async () => {
    const user = userEvent.setup();
    render(<NotasForm onSubmit={vi.fn()} estudiantes={estudiantes} />);

    await user.click(screen.getByRole("button", { name: "Crear nota" }));
    expect(screen.getByText("Seleccione un estudiante.")).toBeInTheDocument();
    expect(screen.getByText("Seleccione una materia.")).toBeInTheDocument();
    expect(
      screen.getByText("La calificación es obligatoria."),
    ).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/^Estudiante/), "1");
    await user.selectOptions(
      screen.getByLabelText(/^Materia/),
      "Programación I",
    );
    await user.type(screen.getByLabelText(/Calificación/), "101");
    await user.click(screen.getByRole("button", { name: "Crear nota" }));

    expect(
      screen.getByText("La calificación debe ser un número entre 0 y 100."),
    ).toBeInTheDocument();
  });

  it("submits a typed payload with numeric ids and grades", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<NotasForm onSubmit={onSubmit} estudiantes={estudiantes} />);

    await user.selectOptions(screen.getByLabelText(/^Estudiante/), "1");
    await user.selectOptions(
      screen.getByLabelText(/^Materia/),
      "Bases de Datos",
    );
    await user.type(screen.getByLabelText(/Calificación/), "88.5");
    await user.click(screen.getByRole("button", { name: "Crear nota" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toEqual({
      estudianteId: 1,
      materia: "Bases de Datos",
      calificacion: 88.5,
    });
  });

  it("disables submission while pending and supports edit/cancel", async () => {
    const user = userEvent.setup();
    let resolveSubmit: (() => void) | undefined;
    const onSubmit = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveSubmit = resolve;
        }),
    );
    const onCancel = vi.fn();
    const nota: Nota = {
      id: 9,
      estudianteId: 1,
      materia: "Materia Personalizada",
      calificacion: 77,
      createdAt: "2026-01-01T10:00:00.000Z",
      Estudiante: estudiantes[0],
    };

    render(
      <NotasForm
        onSubmit={onSubmit}
        estudiantes={estudiantes}
        notaEditar={nota}
        onCancel={onCancel}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Editar nota" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^Estudiante/)).toHaveValue("1");
    expect(screen.getByLabelText(/^Materia/)).toHaveValue(
      "Materia Personalizada",
    );
    expect(screen.getByLabelText(/Calificación/)).toHaveValue(77);

    await user.click(screen.getByRole("button", { name: "Cancelar edición" }));
    expect(onCancel).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Actualizar nota" }));
    const pending = screen.getByRole("button", { name: "Guardando..." });
    expect(pending).toBeDisabled();
    expect(onSubmit).toHaveBeenCalledWith({
      estudianteId: 1,
      materia: "Materia Personalizada",
      calificacion: 77,
    });

    resolveSubmit?.();
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Actualizar nota" }),
      ).toBeEnabled(),
    );
  });
});
