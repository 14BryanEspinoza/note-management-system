import { useState, type ChangeEvent, type FormEvent } from "react";
import type { Estudiante, EstudiantePayload } from "../types";
import "../style/Form.css";

interface EstudiantesFormProps {
  onSubmit: (data: EstudiantePayload) => void | Promise<void>;
  estudianteEditar?: Estudiante | null;
}

const emptyForm: EstudiantePayload = {
  nombre: "",
  apellido: "",
  numeroIdentificacion: "",
  grado: "",
  correo: "",
};

const toFormData = (estudiante?: Estudiante | null): EstudiantePayload =>
  estudiante
    ? {
        nombre: estudiante.nombre,
        apellido: estudiante.apellido,
        numeroIdentificacion: estudiante.numeroIdentificacion,
        grado: estudiante.grado,
        correo: estudiante.correo ?? "",
      }
    : { ...emptyForm };

function EstudiantesForm({ onSubmit, estudianteEditar }: EstudiantesFormProps) {
  const [formData, setFormData] = useState<EstudiantePayload>(() =>
    toFormData(estudianteEditar),
  );

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void onSubmit(formData);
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

      <input
        type="text"
        name="grado"
        placeholder="Grado"
        aria-label="Grado"
        value={formData.grado}
        onChange={handleChange}
        required
      />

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
