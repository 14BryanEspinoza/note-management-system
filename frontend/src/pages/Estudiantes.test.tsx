import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import Estudiantes from "./Estudiantes";
import { ApiError, estudiantesService } from "../services/api";
import type { Estudiante } from "../types";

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

const fillStudentForm = async (
  user: ReturnType<typeof userEvent.setup>,
  nombre: string,
  apellido: string,
  identificacion: string,
) => {
  await user.type(screen.getByLabelText(/^Nombre/), nombre);
  await user.type(screen.getByLabelText(/^Apellido/), apellido);
  await user.type(
    screen.getByLabelText(/^Número de identificación/),
    identificacion,
  );
  await user.selectOptions(document.getElementById("estudiante-anio")!, "4");
  await user.selectOptions(
    document.getElementById("estudiante-trimestre")!,
    "2",
  );
};

describe("Estudiantes page", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("loads students and filters by search, year and trimester", async () => {
    const user = userEvent.setup();
    vi.spyOn(estudiantesService, "getAll").mockResolvedValue({
      data: estudiantes,
    } as never);
    render(<Estudiantes />);

    expect(screen.getByText("Cargando estudiantes...")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("ID-1")).toBeInTheDocument());
    expect(
      screen.getByText("Mostrando 2 de 2 estudiantes."),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText("Buscar"), "luis");
    expect(
      screen.getByText("Mostrando 1 de 2 estudiantes."),
    ).toBeInTheDocument();
    expect(screen.queryByText("ID-1")).not.toBeInTheDocument();

    await user.clear(screen.getByLabelText("Buscar"));
    await user.selectOptions(
      document.getElementById("estudiantes-filtro-anio")!,
      "5",
    );
    await user.selectOptions(
      document.getElementById("estudiantes-filtro-trimestre")!,
      "3",
    );
    expect(
      screen.getByText("Mostrando 1 de 2 estudiantes."),
    ).toBeInTheDocument();
    expect(screen.getByText("ID-1")).toBeInTheDocument();

    await user.selectOptions(
      document.getElementById("estudiantes-filtro-anio")!,
      "2",
    );
    expect(
      screen.getByText(
        "No se encontraron estudiantes con los filtros aplicados",
      ),
    ).toBeInTheDocument();
  });

  it("creates a student and refreshes the list", async () => {
    const user = userEvent.setup();
    const getAll = vi
      .spyOn(estudiantesService, "getAll")
      .mockResolvedValueOnce({ data: [] } as never)
      .mockResolvedValueOnce({ data: [estudiantes[0]] } as never);
    const create = vi
      .spyOn(estudiantesService, "create")
      .mockResolvedValue({ data: estudiantes[0] } as never);
    render(<Estudiantes />);

    await waitFor(() =>
      expect(
        screen.getByText("Aún no hay estudiantes registrados"),
      ).toBeInTheDocument(),
    );

    await fillStudentForm(user, "Ana", "Martínez", "ID-1");
    await user.click(screen.getByRole("button", { name: "Crear estudiante" }));

    await waitFor(() => expect(create).toHaveBeenCalledTimes(1));
    expect(create).toHaveBeenCalledWith({
      nombre: "Ana",
      apellido: "Martínez",
      numeroIdentificacion: "ID-1",
      anio: 4,
      trimestre: 2,
      correo: "",
    });
    await waitFor(() =>
      expect(
        screen.getByText("Estudiante creado correctamente."),
      ).toBeInTheDocument(),
    );
    expect(getAll).toHaveBeenCalledTimes(2);
    expect(screen.getByText("ID-1")).toBeInTheDocument();
  });

  it("edits and updates an existing student", async () => {
    const user = userEvent.setup();
    vi.spyOn(estudiantesService, "getAll").mockResolvedValue({
      data: estudiantes,
    } as never);
    const update = vi
      .spyOn(estudiantesService, "update")
      .mockResolvedValue({ data: estudiantes[0] } as never);
    render(<Estudiantes />);

    await waitFor(() => expect(screen.getByText("ID-1")).toBeInTheDocument());
    await user.click(
      screen.getByRole("button", { name: "Editar a Ana Martínez" }),
    );
    expect(
      screen.getByRole("heading", { name: "Editar estudiante" }),
    ).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/^Nombre/));
    await user.type(screen.getByLabelText(/^Nombre/), "Ana María");
    await user.click(
      screen.getByRole("button", { name: "Actualizar estudiante" }),
    );

    await waitFor(() => expect(update).toHaveBeenCalledTimes(1));
    expect(update).toHaveBeenCalledWith(1, {
      nombre: "Ana María",
      apellido: "Martínez",
      numeroIdentificacion: "ID-1",
      anio: 5,
      trimestre: 3,
      correo: "ana@example.test",
    });
    await waitFor(() =>
      expect(
        screen.getByText("Estudiante actualizado correctamente."),
      ).toBeInTheDocument(),
    );
    expect(
      screen.getByRole("heading", { name: "Nuevo estudiante" }),
    ).toBeInTheDocument();
  });

  it("deletes a student after confirmation and cancels safely", async () => {
    const user = userEvent.setup();
    vi.spyOn(estudiantesService, "getAll")
      .mockResolvedValueOnce({ data: estudiantes } as never)
      .mockResolvedValueOnce({ data: [estudiantes[1]] } as never);
    const remove = vi
      .spyOn(estudiantesService, "delete")
      .mockResolvedValue({ data: { message: "ok" } } as never);
    render(<Estudiantes />);

    await waitFor(() => expect(screen.getByText("ID-1")).toBeInTheDocument());
    await user.click(
      screen.getByRole("button", { name: "Eliminar a Ana Martínez" }),
    );
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(remove).not.toHaveBeenCalled();

    await user.click(
      screen.getByRole("button", { name: "Eliminar a Ana Martínez" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Eliminar estudiante" }),
    );

    await waitFor(() => expect(remove).toHaveBeenCalledWith(1));
    await waitFor(() =>
      expect(
        screen.getByText("Estudiante eliminado correctamente."),
      ).toBeInTheDocument(),
    );
    expect(screen.queryByText("ID-1")).not.toBeInTheDocument();
  });

  it("shows load and action errors and supports retry", async () => {
    const user = userEvent.setup();
    const getAll = vi
      .spyOn(estudiantesService, "getAll")
      .mockRejectedValueOnce(new ApiError("Error al cargar", 500))
      .mockResolvedValueOnce({ data: estudiantes } as never);
    vi.spyOn(estudiantesService, "create").mockRejectedValueOnce(
      new ApiError("No se pudo guardar", 409),
    );
    vi.spyOn(estudiantesService, "delete").mockRejectedValueOnce(
      new ApiError("No se pudo eliminar", 500),
    );
    render(<Estudiantes />);

    await waitFor(() =>
      expect(screen.getByText("Error al cargar")).toBeInTheDocument(),
    );
    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    await waitFor(() => expect(screen.getByText("ID-1")).toBeInTheDocument());
    expect(getAll).toHaveBeenCalledTimes(2);

    await fillStudentForm(user, "Nuevo", "Alumno", "ID-9");
    await user.click(screen.getByRole("button", { name: "Crear estudiante" }));
    await waitFor(() =>
      expect(screen.getByText("No se pudo guardar")).toBeInTheDocument(),
    );

    await user.click(
      screen.getByRole("button", { name: "Eliminar a Ana Martínez" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Eliminar estudiante" }),
    );
    await waitFor(() =>
      expect(screen.getByText("No se pudo eliminar")).toBeInTheDocument(),
    );
  });

  it("resets edit mode on cancel", async () => {
    const user = userEvent.setup();
    vi.spyOn(estudiantesService, "getAll").mockResolvedValue({
      data: estudiantes,
    } as never);
    render(<Estudiantes />);

    await waitFor(() => expect(screen.getByText("ID-1")).toBeInTheDocument());
    await user.click(
      screen.getByRole("button", { name: "Editar a Ana Martínez" }),
    );
    expect(screen.getByLabelText(/^Nombre/)).toHaveValue("Ana");

    await user.click(screen.getByRole("button", { name: "Cancelar edición" }));
    expect(
      screen.getByRole("heading", { name: "Nuevo estudiante" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^Nombre/)).toHaveValue("");
  });
});
