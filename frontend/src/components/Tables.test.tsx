import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import EstudiantesTable from "./EstudiantesTable";
import NotasTable from "./NotasTable";
import type { Estudiante, Nota } from "../types";

const estudiantes: Estudiante[] = [
  {
    id: 1,
    nombre: "Ana",
    apellido: "Martínez",
    numeroIdentificacion: "ID-1",
    anio: 5,
    trimestre: 3,
    correo: "ana@example.test",
  },
  {
    id: 2,
    nombre: "Luis",
    apellido: "García",
    numeroIdentificacion: "ID-2",
    anio: 2,
    trimestre: 1,
    correo: null,
  },
];

describe("EstudiantesTable", () => {
  it("renders student rows, empty email and action callbacks", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    render(
      <EstudiantesTable
        estudiantes={estudiantes}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    );

    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText("ID-1")).toBeInTheDocument();
    expect(screen.getByText("—")).toBeInTheDocument();
    expect(screen.getByText("ana@example.test")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Editar a Ana Martínez" }),
    );
    expect(onEdit).toHaveBeenCalledWith(estudiantes[0]);

    await user.click(
      screen.getByRole("button", { name: "Eliminar a Luis García" }),
    );
    expect(onDelete).toHaveBeenCalledWith(estudiantes[1]);
  });

  it("disables the delete button for the row being deleted", () => {
    render(
      <EstudiantesTable
        estudiantes={estudiantes}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        deletingId={2}
      />,
    );

    const deleteButton = screen.getByRole("button", {
      name: "Eliminar a Luis García",
    });
    expect(deleteButton).toBeDisabled();
    expect(deleteButton).toHaveTextContent("Eliminando...");
  });
});

describe("NotasTable", () => {
  const notas: Nota[] = [
    {
      id: 10,
      estudianteId: 1,
      materia: "Programación I",
      calificacion: 88,
      createdAt: "2026-02-10T12:00:00.000Z",
      Estudiante: estudiantes[0],
    },
    {
      id: 11,
      estudianteId: 2,
      materia: "Bases de Datos",
      calificacion: 92,
      createdAt: "fecha-invalida",
    },
  ];

  it("renders relations, fallback names and invalid dates", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    render(<NotasTable notas={notas} onEdit={onEdit} onDelete={onDelete} />);

    expect(screen.getByText("Ana Martínez")).toBeInTheDocument();
    expect(screen.getByText("Estudiante #2")).toBeInTheDocument();
    expect(screen.getByText("Fecha no disponible")).toBeInTheDocument();
    expect(screen.getByText("88")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: "Editar nota de Ana Martínez en Programación I",
      }),
    );
    expect(onEdit).toHaveBeenCalledWith(notas[0]);

    await user.click(
      screen.getByRole("button", {
        name: "Eliminar nota de Estudiante #2 en Bases de Datos",
      }),
    );
    expect(onDelete).toHaveBeenCalledWith(notas[1]);
  });

  it("shows deleting state and disables the delete button", () => {
    render(
      <NotasTable
        notas={notas}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        deletingId={10}
      />,
    );

    const button = screen.getByRole("button", {
      name: "Eliminar nota de Ana Martínez en Programación I",
    });
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent("Eliminando...");
  });
});
