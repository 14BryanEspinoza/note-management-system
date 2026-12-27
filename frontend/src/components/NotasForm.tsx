import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { MATERIAS } from "../constants";
import type { Estudiante, Nota, NotaPayload } from "../types";
import Icon from "./Icon";
import "../style/Form.css";

interface NotasFormProps {
  onSubmit: (data: NotaPayload) => Promise<void>;
  estudiantes: Estudiante[];
  notaEditar?: Nota | null;
  onCancel?: () => void;
}

interface FormState {
  estudianteId: string;
  materia: string;
  calificacion: string;
}

type FormErrors = Partial<Record<keyof FormState, string>>;

const EMPTY_FORM: FormState = {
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
    : { ...EMPTY_FORM };

const validateForm = (data: FormState): FormErrors => {
  const errors: FormErrors = {};
  const estudianteId = Number(data.estudianteId);
  const calificacionTexto = data.calificacion.trim();
  const calificacion = Number(calificacionTexto);

  if (
    !data.estudianteId ||
    !Number.isInteger(estudianteId) ||
    estudianteId <= 0
  ) {
    errors.estudianteId = "Seleccione un estudiante.";
  }

  if (!data.materia) {
    errors.materia = "Seleccione una materia.";
  }

  if (!calificacionTexto) {
    errors.calificacion = "La calificación es obligatoria.";
  } else if (
    !Number.isFinite(calificacion) ||
    calificacion < 0 ||
    calificacion > 100
  ) {
    errors.calificacion = "La calificación debe ser un número entre 0 y 100.";
  }

  return errors;
};

function NotasForm({
  onSubmit,
  estudiantes,
  notaEditar,
  onCancel,
}: NotasFormProps) {
  const [formData, setFormData] = useState<FormState>(() =>
    toFormData(notaEditar),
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

  const materias =
    notaEditar && !MATERIAS.includes(notaEditar.materia)
      ? [...MATERIAS, notaEditar.materia]
      : MATERIAS;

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
    if (submitting || estudiantes.length === 0) return;

    const validationErrors = validateForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setFailedSubmitCount((count) => count + 1);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        estudianteId: Number(formData.estudianteId),
        materia: formData.materia,
        calificacion: Number(formData.calificacion.trim()),
      });
    } catch {
      // The parent page displays the API error message.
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
      <h2>{notaEditar ? "Editar nota" : "Nueva nota"}</h2>
      <p className="form-legend">
        Los campos marcados con <span aria-hidden="true">*</span> son
        obligatorios.
      </p>

      <p
        id="nota-sin-estudiantes"
        className={`form-hint${estudiantes.length > 0 ? " form-hint--reserved" : ""}`}
        aria-hidden={estudiantes.length > 0 ? true : undefined}
      >
        Primero debe registrar al menos un estudiante para poder asignar notas.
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
        <label htmlFor="nota-estudiante">
          Estudiante{" "}
          <span className="required-mark" aria-hidden="true">
            *
          </span>
        </label>
        <select
          id="nota-estudiante"
          name="estudianteId"
          value={formData.estudianteId}
          onChange={handleChange}
          aria-invalid={errors.estudianteId ? true : undefined}
          aria-describedby={
            errors.estudianteId
              ? "nota-estudiante-error"
              : estudiantes.length === 0
                ? "nota-sin-estudiantes"
                : undefined
          }
          disabled={estudiantes.length === 0}
          required
        >
          <option value="">Seleccionar estudiante</option>
          {estudiantes.map((est) => (
            <option key={est.id} value={est.id}>
              {est.nombre} {est.apellido}
            </option>
          ))}
        </select>
        {errors.estudianteId && (
          <p id="nota-estudiante-error" className="field-error">
            {errors.estudianteId}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="nota-materia">
          Materia{" "}
          <span className="required-mark" aria-hidden="true">
            *
          </span>
        </label>
        <select
          id="nota-materia"
          name="materia"
          value={formData.materia}
          onChange={handleChange}
          aria-invalid={errors.materia ? true : undefined}
          aria-describedby={errors.materia ? "nota-materia-error" : undefined}
          required
        >
          <option value="">Seleccionar materia</option>
          {materias.map((materia) => (
            <option key={materia} value={materia}>
              {materia}
            </option>
          ))}
        </select>
        {errors.materia && (
          <p id="nota-materia-error" className="field-error">
            {errors.materia}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="nota-calificacion">
          Calificación (0-100){" "}
          <span className="required-mark" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="nota-calificacion"
          type="number"
          name="calificacion"
          inputMode="decimal"
          value={formData.calificacion}
          onChange={handleChange}
          min="0"
          max="100"
          step="0.01"
          aria-invalid={errors.calificacion ? true : undefined}
          aria-describedby={
            errors.calificacion
              ? "nota-calificacion-error"
              : "nota-calificacion-hint"
          }
          required
        />
        <p id="nota-calificacion-hint" className="field-hint">
          Ingrese un valor numérico entre 0 y 100.
        </p>
        {errors.calificacion && (
          <p id="nota-calificacion-error" className="field-error">
            {errors.calificacion}
          </p>
        )}
      </div>

      <div className="form-actions">
        <button
          type="submit"
          className="btn btn--primary"
          disabled={submitting || estudiantes.length === 0}
        >
          {submitting
            ? "Guardando..."
            : notaEditar
              ? "Actualizar nota"
              : "Crear nota"}
        </button>
        {notaEditar && onCancel && (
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

export default NotasForm;
