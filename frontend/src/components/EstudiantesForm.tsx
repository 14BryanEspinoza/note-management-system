import { useState, type ChangeEvent, type FormEvent } from "react";
import type { Estudiante, EstudiantePayload } from "../types";
import "../style/Form.css";

interface EstudiantesFormProps {
  onSubmit: (data: EstudiantePayload) => void | Promise<void>;
  estudianteEditar?: Estudiante | null;
}

interface FormState {
  nombre: string;
  apellido: string;
  numeroIdentificacion: string;
  anio: string;
  trimestre: string;
  correo: string;
}

const emptyForm: FormState = {
  nombre: "",
  apellido: "",
  numeroIdentificacion: "",
  anio: "1",
  trimestre: "1",
  correo: "",
};

const toFormData = (estudiante?: Estudiante | null): FormState =>
  estudiante
    ? {
        nombre: estudiante.nombre,
        apellido: estudiante.apellido,
        numeroIdentificacion: estudiante.numeroIdentificacion,
        anio: String(estudiante.anio),
        trimestre: String(estudiante.trimestre),
        correo: estudiante.correo ?? "",
      }
    : { ...emptyForm };

function EstudiantesForm({ onSubmit, estudianteEditar }: EstudiantesFormProps) {
  const [formData, setFormData] = useState<FormState>(() =>
    toFormData(estudianteEditar),
  );

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void onSubmit({
      nombre: formData.nombre,
      apellido: formData.apellido,
      numeroIdentificacion: formData.numeroIdentificacion,
      anio: Number(formData.anio),
      trimestre: Number(formData.trimestre),
      correo: formData.correo,
    });
    setFormData({ ...emptyForm });
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h2>{estudianteEditar ? "Editar Estudiante" : "Nuevo Estudiante"}</h2>

      <input
        type="text"
        name="nombre"
        placeholder="Nombre"
        aria-label="Nombre"
        value={formData.nombre}
        onChange={handleChange}
        required
      />

      <input
        type="text"
        name="apellido"
        placeholder="Apellido"
        aria-label="Apellido"
        value={formData.apellido}
        onChange={handleChange}
        required
      />

      <input
        type="text"
        name="numeroIdentificacion"
        placeholder="Número de Identificación"
        aria-label="Número de identificación"
        value={formData.numeroIdentificacion}
        onChange={handleChange}
        required
      />

      <select
        name="anio"
        aria-label="Año"
        value={formData.anio}
        onChange={handleChange}
        required
      >
        {[1, 2, 3, 4, 5].map((value) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </select>

      <select
        name="trimestre"
        aria-label="Trimestre"
        value={formData.trimestre}
        onChange={handleChange}
        required
      >
        {[1, 2, 3].map((value) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </select>

      <input
        type="email"
        name="correo"
        placeholder="Correo"
        aria-label="Correo electrónico"
        value={formData.correo}
        onChange={handleChange}
      />

      <button type="submit" className="btn-submit">
        {estudianteEditar ? "Actualizar" : "Crear"}
      </button>
    </form>
  );
}

export default EstudiantesForm;
