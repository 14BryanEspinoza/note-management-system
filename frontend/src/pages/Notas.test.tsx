import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import Notas from "./Notas";
import { ApiError, estudiantesService, notasService } from "../services/api";
import type { Estudiante, Nota } from "../types";

const estudiantes: Estudiante[] = [
  {
    id: 1,
    nombre: "Ana",
    apellido: "Martínez",
    numeroIdentificacion: "ID-1",
    anio: 5,
    trimestre: 3,
  },
  {
    id: 2,
    nombre: "Luis",
    apellido: "García",
    numeroIdentificacion: "ID-2",
    anio: 2,
    trimestre: 1,
  },
];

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
    createdAt: "2026-02-11T12:00:00.000Z",
    Estudiante: estudiantes[1],
  },
];

const mockLoad = (initialNotas: Nota[] = notas) => {
  const getAllNotas = vi
    .spyOn(notasService, "getAll")
    .mockResolvedValue({ data: initialNotas } as never);
  const getAllEstudiantes = vi
    .spyOn(estudiantesService, "getAll")
    .mockResolvedValue({ data: estudiantes } as never);
  return { getAllNotas, getAllEstudiantes };
};

const renderNotas = () => render(<Notas />);

describe("Notas page", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("loads notes and filters by student and subject", async () => {
    const user = userEvent.setup();
    mockLoad();
    renderNotas();

    expect(screen.getByText("Cargando notas...")).toBeInTheDocument();
    await waitFor(() =>
      expect(
        screen.getByRole("cell", { name: "Programación I" }),
      ).toBeInTheDocument(),
    );
    expect(screen.getByText("Mostrando 2 de 2 notas.")).toBeInTheDocument();

    await user.selectOptions(
      document.getElementById("notas-filtro-estudiante")!,
      "2",
    );
    expect(screen.getByText("Mostrando 1 de 2 notas.")).toBeInTheDocument();
    expect(
      screen.queryByRole("cell", { name: "Programación I" }),
    ).not.toBeInTheDocument();

    await user.selectOptions(
      document.getElementById("notas-filtro-estudiante")!,
      "",
    );
    await user.selectOptions(
      document.getElementById("notas-filtro-materia")!,
      "Programación I",
    );
    expect(screen.getByText("Mostrando 1 de 2 notas.")).toBeInTheDocument();

    await user.selectOptions(
      document.getElementById("notas-filtro-materia")!,
      "Bases de Datos",
    );
    await user.selectOptions(
      document.getElementById("notas-filtro-estudiante")!,
      "2",
    );
    expect(screen.getByText("Mostrando 1 de 2 notas.")).toBeInTheDocument();

    await user.selectOptions(
      document.getElementById("notas-filtro-estudiante")!,
      "1",
    );
    expect(
      screen.getByText("No se encontraron notas con los filtros aplicados"),
    ).toBeInTheDocument();
  });

  it("creates a note and refreshes notes and students", async () => {
    const user = userEvent.setup();
    const getAllNotas = vi
      .spyOn(notasService, "getAll")
      .mockResolvedValueOnce({ data: [] } as never)
      .mockResolvedValueOnce({ data: [notas[0]] } as never);
    vi.spyOn(estudiantesService, "getAll").mockResolvedValue({
      data: estudiantes,
    } as never);
    const create = vi
      .spyOn(notasService, "create")
      .mockResolvedValue({ data: notas[0] } as never);
    renderNotas();

    await waitFor(() =>
      expect(
        screen.getByText("Aún no hay notas registradas"),
      ).toBeInTheDocument(),
    );

    await user.selectOptions(document.getElementById("nota-estudiante")!, "1");
    await user.selectOptions(
      document.getElementById("nota-materia")!,
      "Programación I",
    );
    await user.type(screen.getByLabelText(/Calificación/), "88");
    await user.click(screen.getByRole("button", { name: "Crear nota" }));

    await waitFor(() => expect(create).toHaveBeenCalledTimes(1));
    expect(create).toHaveBeenCalledWith({
      estudianteId: 1,
      materia: "Programación I",
      calificacion: 88,
    });
    await waitFor(() =>
      expect(
        screen.getByText("Nota creada correctamente."),
      ).toBeInTheDocument(),
    );
    expect(getAllNotas).toHaveBeenCalledTimes(2);
    expect(
      screen.getByRole("cell", { name: "Programación I" }),
    ).toBeInTheDocument();
  });

  it("edits and updates an existing note", async () => {
    const user = userEvent.setup();
    mockLoad();
    const update = vi
      .spyOn(notasService, "update")
      .mockResolvedValue({ data: notas[0] } as never);
    renderNotas();

    await waitFor(() =>
      expect(
        screen.getByRole("cell", { name: "Programación I" }),
      ).toBeInTheDocument(),
    );
    await user.click(
      screen.getByRole("button", {
        name: "Editar nota de Ana Martínez en Programación I",
      }),
    );
    expect(
      screen.getByRole("heading", { name: "Editar nota" }),
    ).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/Calificación/));
    await user.type(screen.getByLabelText(/Calificación/), "95");
    await user.click(screen.getByRole("button", { name: "Actualizar nota" }));

    await waitFor(() => expect(update).toHaveBeenCalledTimes(1));
    expect(update).toHaveBeenCalledWith(10, {
      estudianteId: 1,
      materia: "Programación I",
      calificacion: 95,
    });
    await waitFor(() =>
      expect(
        screen.getByText("Nota actualizada correctamente."),
      ).toBeInTheDocument(),
    );
    expect(
      screen.getByRole("heading", { name: "Nueva nota" }),
    ).toBeInTheDocument();
  });

  it("deletes a note after confirmation and shows its student name", async () => {
    const user = userEvent.setup();
    vi.spyOn(notasService, "getAll")
      .mockResolvedValueOnce({ data: notas } as never)
      .mockResolvedValueOnce({ data: [notas[1]] } as never);
    vi.spyOn(estudiantesService, "getAll").mockResolvedValue({
      data: estudiantes,
    } as never);
    const remove = vi
      .spyOn(notasService, "delete")
      .mockResolvedValue({ data: { message: "ok" } } as never);
    renderNotas();

    await waitFor(() =>
      expect(
        screen.getByRole("cell", { name: "Programación I" }),
      ).toBeInTheDocument(),
    );
    await user.click(
      screen.getByRole("button", {
        name: "Eliminar nota de Ana Martínez en Programación I",
      }),
    );
    expect(screen.getByRole("alertdialog")).toHaveTextContent(
      "Ana Martínez en Programación I",
    );
    await user.click(screen.getByRole("button", { name: "Eliminar nota" }));

    await waitFor(() => expect(remove).toHaveBeenCalledWith(10));
    await waitFor(() =>
      expect(
        screen.getByText("Nota eliminada correctamente."),
      ).toBeInTheDocument(),
    );
    expect(
      screen.queryByRole("cell", { name: "Programación I" }),
    ).not.toBeInTheDocument();
  });

  it("handles load errors with retry and action errors", async () => {
    const user = userEvent.setup();
    const getAllNotas = vi
      .spyOn(notasService, "getAll")
      .mockRejectedValueOnce(new ApiError("Error al cargar", 500))
      .mockResolvedValueOnce({ data: notas } as never)
      .mockResolvedValueOnce({ data: notas } as never)
      .mockResolvedValueOnce({ data: notas } as never);
    vi.spyOn(estudiantesService, "getAll").mockResolvedValue({
      data: estudiantes,
    } as never);
    vi.spyOn(notasService, "create").mockRejectedValueOnce(
      new ApiError("No se pudo guardar", 400),
    );
    vi.spyOn(notasService, "delete").mockRejectedValueOnce(
      new ApiError("No se pudo eliminar", 500),
    );
    renderNotas();

    await waitFor(() =>
      expect(screen.getByText("Error al cargar")).toBeInTheDocument(),
    );
    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    await waitFor(() =>
      expect(
        screen.getByRole("cell", { name: "Programación I" }),
      ).toBeInTheDocument(),
    );
    expect(getAllNotas).toHaveBeenCalledTimes(2);

    await user.selectOptions(document.getElementById("nota-estudiante")!, "1");
    await user.selectOptions(
      document.getElementById("nota-materia")!,
      "Programación I",
    );
    await user.type(screen.getByLabelText(/Calificación/), "80");
    await user.click(screen.getByRole("button", { name: "Crear nota" }));
    await waitFor(() =>
      expect(screen.getByText("No se pudo guardar")).toBeInTheDocument(),
    );

    await user.click(
      screen.getByRole("button", {
        name: "Eliminar nota de Ana Martínez en Programación I",
      }),
    );
    await user.click(screen.getByRole("button", { name: "Eliminar nota" }));
    await waitFor(() =>
      expect(screen.getByText("No se pudo eliminar")).toBeInTheDocument(),
    );
  });

  it("resets edit mode on cancel and handles notes without related student", async () => {
    const user = userEvent.setup();
    const orphanNota: Nota = {
      id: 12,
      estudianteId: 99,
      materia: "Materia Huérfana",
      calificacion: 70,
      createdAt: "2026-02-12T12:00:00.000Z",
    };
    vi.spyOn(notasService, "getAll").mockResolvedValue({
      data: [orphanNota],
    } as never);
    vi.spyOn(estudiantesService, "getAll").mockResolvedValue({
      data: estudiantes,
    } as never);
    renderNotas();

    await waitFor(() =>
      expect(
        screen.getByRole("cell", { name: "Materia Huérfana" }),
      ).toBeInTheDocument(),
    );
    await user.click(
      screen.getByRole("button", {
        name: "Editar nota de Estudiante #99 en Materia Huérfana",
      }),
    );
    await user.click(screen.getByRole("button", { name: "Cancelar edición" }));
    expect(
      screen.getByRole("heading", { name: "Nueva nota" }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: "Eliminar nota de Estudiante #99 en Materia Huérfana",
      }),
    );
    expect(screen.getByRole("alertdialog")).toHaveTextContent(
      "Estudiante #99 en Materia Huérfana",
    );
  });
});
