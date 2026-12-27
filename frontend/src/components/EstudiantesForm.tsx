import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { ANIOS, TRIMESTRES } from "../constants";
import type { Estudiante, EstudiantePayload } from "../types";
import Icon from "./Icon";
import "../style/Form.css";

interface EstudiantesFormProps {
  onSubmit: (data: EstudiantePayload) => Promise<void>;
  estudianteEditar?: Estudiante | null;
  onCancel?: () => void;
}

interface FormState {
  nombre: string;
  apellido: string;
  numeroIdentificacion: string;
  anio: string;
  trimestre: string;
  correo: string;
}

type FormErrors = Partial<Record<keyof FormState, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMPTY_FORM: FormState = {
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
    : { ...EMPTY_FORM };

const validateForm = (data: FormState): FormErrors => {
  const errors: FormErrors = {};
  const nombre = data.nombre.trim();
  const apellido = data.apellido.trim();
  const numeroIdentificacion = data.numeroIdentificacion.trim();
  const correo = data.correo.trim();
  const anio = Number(data.anio);
  const trimestre = Number(data.trimestre);

  if (!nombre) {
    errors.nombre = "El nombre es obligatorio.";
  } else if (nombre.length > 100) {
    errors.nombre = "El nombre no puede superar 100 caracteres.";
  }

  if (!apellido) {
    errors.apellido = "El apellido es obligatorio.";
  } else if (apellido.length > 100) {
    errors.apellido = "El apellido no puede superar 100 caracteres.";
  }

  if (!numeroIdentificacion) {
    errors.numeroIdentificacion = "El número de identificación es obligatorio.";
  } else if (numeroIdentificacion.length > 20) {
    errors.numeroIdentificacion =
      "El número de identificación no puede superar 20 caracteres.";
  }

  if (!Number.isInteger(anio) || anio < 1 || anio > 5) {
    errors.anio = "El año debe ser un número entero entre 1 y 5.";
  }

  if (!Number.isInteger(trimestre) || trimestre < 1 || trimestre > 3) {
    errors.trimestre = "El trimestre debe ser un número entero entre 1 y 3.";
  }

  if (correo && !EMAIL_PATTERN.test(correo)) {
    errors.correo = "Ingrese un correo electrónico válido.";
  } else if (correo.length > 100) {
    errors.correo = "El correo no puede superar 100 caracteres.";
  }

  return errors;
};

function EstudiantesForm({
  onSubmit,
  estudianteEditar,
  onCancel,
}: EstudiantesFormProps) {
  const [formData, setFormData] = useState<FormState>(() =>
    toFormData(estudianteEditar),
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [failedSubmitCount, setFailedSubmitCount] = useState(0);
  const summaryRef = useRef<HTMLDivElement>(null);

  const hasErrors = Object.values(errors).some(Boolean);

  useEffect(() => {
    if (failedSubmitCount > 0) {
      summaryRef.current?.focus();
    }
  }, [failedSubmitCount]);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;
    const field = name as keyof FormState;
    setFormData((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const validationErrors = validateForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setFailedSubmitCount((count) => count + 1);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        nombre: formData.nombre.trim(),
        apellido: formData.apellido.trim(),
        numeroIdentificacion: formData.numeroIdentificacion.trim(),
        anio: Number(formData.anio),
        trimestre: Number(formData.trimestre),
        correo: formData.correo.trim(),
      });
    } catch {
      // The parent page displays the API/duplicate error message.
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      className="form"
      onSubmit={(event) => void handleSubmit(event)}
      noValidate
      aria-busy={submitting}
    >
      <h2>{estudianteEditar ? "Editar estudiante" : "Nuevo estudiante"}</h2>
      <p className="form-legend">
        Los campos marcados con <span aria-hidden="true">*</span> son
        obligatorios.
      </p>

      {hasErrors && (
        <div
          ref={summaryRef}
          className="alert alert--error form-error-summary"
          role="alert"
          tabIndex={-1}
        >
          <Icon name="alertCircle" size={20} />
          <div className="alert__body">
            <p>Revise los campos marcados antes de continuar.</p>
          </div>
        </div>
      )}

      <div className="form-field">
        <label htmlFor="estudiante-nombre">
          Nombre{" "}
          <span className="required-mark" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="estudiante-nombre"
          type="text"
          name="nombre"
          autoComplete="given-name"
          maxLength={100}
          value={formData.nombre}
          onChange={handleChange}
          aria-invalid={errors.nombre ? true : undefined}
          aria-describedby={
            errors.nombre ? "estudiante-nombre-error" : undefined
          }
          required
        />
        {errors.nombre && (
          <p id="estudiante-nombre-error" className="field-error">
            {errors.nombre}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="estudiante-apellido">
          Apellido{" "}
          <span className="required-mark" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="estudiante-apellido"
          type="text"
          name="apellido"
          autoComplete="family-name"
          maxLength={100}
          value={formData.apellido}
          onChange={handleChange}
          aria-invalid={errors.apellido ? true : undefined}
          aria-describedby={
            errors.apellido ? "estudiante-apellido-error" : undefined
          }
          required
        />
        {errors.apellido && (
          <p id="estudiante-apellido-error" className="field-error">
            {errors.apellido}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="estudiante-identificacion">
          Número de identificación{" "}
          <span className="required-mark" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="estudiante-identificacion"
          type="text"
          name="numeroIdentificacion"
          autoComplete="off"
          maxLength={20}
          value={formData.numeroIdentificacion}
          onChange={handleChange}
          aria-invalid={errors.numeroIdentificacion ? true : undefined}
          aria-describedby={
            errors.numeroIdentificacion
              ? "estudiante-identificacion-error"
              : undefined
          }
          required
        />
        {errors.numeroIdentificacion && (
          <p id="estudiante-identificacion-error" className="field-error">
            {errors.numeroIdentificacion}
          </p>
        )}
      </div>

      <div className="form-row">
        <div className="form-field">
          <label htmlFor="estudiante-anio">
            Año{" "}
            <span className="required-mark" aria-hidden="true">
              *
            </span>
          </label>
          <select
            id="estudiante-anio"
            name="anio"
            value={formData.anio}
            onChange={handleChange}
            aria-invalid={errors.anio ? true : undefined}
            aria-describedby={errors.anio ? "estudiante-anio-error" : undefined}
            required
          >
            {ANIOS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          {errors.anio && (
            <p id="estudiante-anio-error" className="field-error">
              {errors.anio}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="estudiante-trimestre">
            Trimestre{" "}
            <span className="required-mark" aria-hidden="true">
              *
            </span>
          </label>
          <select
            id="estudiante-trimestre"
            name="trimestre"
            value={formData.trimestre}
            onChange={handleChange}
            aria-invalid={errors.trimestre ? true : undefined}
            aria-describedby={
              errors.trimestre ? "estudiante-trimestre-error" : undefined
            }
            required
          >
            {TRIMESTRES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          {errors.trimestre && (
            <p id="estudiante-trimestre-error" className="field-error">
              {errors.trimestre}
            </p>
          )}
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="estudiante-correo">Correo electrónico (opcional)</label>
        <input
          id="estudiante-correo"
          type="email"
          name="correo"
          autoComplete="email"
          maxLength={100}
          value={formData.correo}
          onChange={handleChange}
          aria-invalid={errors.correo ? true : undefined}
          aria-describedby={
            errors.correo ? "estudiante-correo-error" : undefined
          }
        />
        {errors.correo && (
          <p id="estudiante-correo-error" className="field-error">
            {errors.correo}
          </p>
        )}
      </div>

      <div className="form-actions">
        <button
          type="submit"
          className="btn btn--primary"
          disabled={submitting}
        >
          {submitting
            ? "Guardando..."
            : estudianteEditar
              ? "Actualizar estudiante"
              : "Crear estudiante"}
        </button>
        {estudianteEditar && onCancel && (
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancelar edición
          </button>
        )}
      </div>
    </form>
  );
}

export default EstudiantesForm;
