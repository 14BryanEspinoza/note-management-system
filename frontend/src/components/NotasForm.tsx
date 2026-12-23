import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { estudiantesService } from "../services/api";
import type { Estudiante, Nota, NotaPayload } from "../types";
import "../style/Form.css";

const MATERIAS = [
  "Programación I",
  "Programación II",
  "Desarrollo Web",
  "Bases de Datos",
];

interface NotasFormProps {
  onSubmit: (data: NotaPayload) => void | Promise<void>;
  notaEditar?: Nota | null;
}

interface FormState {
  estudianteId: string;
  materia: string;
  calificacion: string;
}

const emptyForm: FormState = {
  estudianteId: "",
  materia: "",
  calificacion: "",
};

const toFormData = (nota?: Nota | null): FormState =>
  nota
    ? {
        estudianteId: String(nota.estudianteId),
        materia: nota.materia,
        calificacion: String(nota.calificacion),
      }
    : { ...emptyForm };

function NotasForm({ onSubmit, notaEditar }: NotasFormProps) {
  const [formData, setFormData] = useState<FormState>(() =>
    toFormData(notaEditar),
  );
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);

  useEffect(() => {
    let active = true;

    estudiantesService
      .getAll()
      .then(({ data }) => {
        if (active) setEstudiantes(data);
      })
      .catch((err: unknown) => {
        console.error("Error cargando estudiantes:", err);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void onSubmit({
      estudianteId: Number(formData.estudianteId),
      materia: formData.materia,
      calificacion: Number(formData.calificacion),
    });
    setFormData({ ...emptyForm });
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h2>{notaEditar ? "Editar Nota" : "Nueva Nota"}</h2>

      <select
        name="estudianteId"
        aria-label="Estudiante"
        value={formData.estudianteId}
        onChange={handleChange}
        required
      >
        <option value="">Seleccionar Estudiante</option>
        {estudiantes.map((est) => (
          <option key={est.id} value={est.id}>
            {est.nombre} {est.apellido}
          </option>
        ))}
      </select>

      <select
        name="materia"
        aria-label="Materia"
        value={formData.materia}
        onChange={handleChange}
        required
      >
        <option value="">Seleccionar Materia</option>
        {MATERIAS.map((mat) => (
          <option key={mat} value={mat}>
            {mat}
          </option>
        ))}
      </select>

      <input
        type="number"
        name="calificacion"
        placeholder="Calificación (0-100)"
        aria-label="Calificación"
        value={formData.calificacion}
        onChange={handleChange}
        min="0"
        max="100"
        step="0.01"
        required
      />

      <button type="submit" className="btn-submit">
        {notaEditar ? "Actualizar" : "Crear"}
      </button>
    </form>
  );
}

export default NotasForm;
