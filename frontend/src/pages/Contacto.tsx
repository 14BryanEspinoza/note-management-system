import { useState, type ChangeEvent, type FormEvent } from "react";
import { contactosService, getApiErrorMessage } from "../services/api";
import type { ContactoPayload } from "../types";
import "../style/Form.css";
import "../style/PageContent.css";

type ContactoField = keyof ContactoPayload;

type ContactoErrors = Partial<Record<ContactoField, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMPTY_FORM: ContactoPayload = {
  nombre: "",
  correo: "",
  asunto: "",
  mensaje: "",
};

const validateContacto = (data: ContactoPayload): ContactoErrors => {
  const errors: ContactoErrors = {};

  if (!data.nombre.trim()) {
    errors.nombre = "El nombre es obligatorio.";
  } else if (data.nombre.trim().length > 100) {
    errors.nombre = "El nombre no puede superar 100 caracteres.";
  }

  if (!data.correo.trim()) {
    errors.correo = "El correo electrónico es obligatorio.";
  } else if (!EMAIL_PATTERN.test(data.correo.trim())) {
    errors.correo = "Ingrese un correo electrónico válido.";
  } else if (data.correo.trim().length > 100) {
    errors.correo = "El correo no puede superar 100 caracteres.";
  }

  if (!data.asunto.trim()) {
    errors.asunto = "El asunto es obligatorio.";
  } else if (data.asunto.trim().length > 150) {
    errors.asunto = "El asunto no puede superar 150 caracteres.";
  }

  if (!data.mensaje.trim()) {
    errors.mensaje = "El mensaje es obligatorio.";
  } else if (data.mensaje.trim().length > 5000) {
    errors.mensaje = "El mensaje no puede superar 5000 caracteres.";
  }

  return errors;
};

function Contacto() {
  const [formData, setFormData] = useState<ContactoPayload>({ ...EMPTY_FORM });
  const [fieldErrors, setFieldErrors] = useState<ContactoErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    const field = name as ContactoField;
    setFormData((previous) => ({ ...previous, [field]: value }));
    setFieldErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const errors = validateContacto(formData);
    setFieldErrors(errors);
    setError(null);
    setSuccess(null);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);

    try {
      const payload: ContactoPayload = {
        nombre: formData.nombre.trim(),
        correo: formData.correo.trim(),
        asunto: formData.asunto.trim(),
        mensaje: formData.mensaje.trim(),
      };
      const { data } = await contactosService.create(payload);
      setSuccess(
        data.message ||
          "Mensaje enviado correctamente. Gracias por escribirnos.",
      );
      setFormData({ ...EMPTY_FORM });
      setFieldErrors({});
    } catch (err: unknown) {
      setError(
        getApiErrorMessage(
          err,
          "No se pudo enviar el mensaje. Intente nuevamente.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-content">
      <div className="auth-container contacto-container">
        <h1>Contacto</h1>
        <p className="contacto-intro">
          ¿Tienes preguntas sobre el sistema o deseas comunicarte con la
          institución? Completa el formulario y te responderemos a la brevedad.
        </p>

        {success && (
          <div className="alert-success" role="status" aria-live="polite">
            {success}
          </div>
        )}

        {error && (
          <div id="contacto-error" className="alert-error" role="alert">
            {error}
          </div>
        )}

        <form
          className="form auth-form"
          onSubmit={(event) => void handleSubmit(event)}
          noValidate
        >
          <div className="form-field">
            <label htmlFor="contacto-nombre">Nombre</label>
            <input
              id="contacto-nombre"
              name="nombre"
              type="text"
              value={formData.nombre}
              onChange={handleChange}
              aria-invalid={fieldErrors.nombre ? true : undefined}
              aria-describedby={
                fieldErrors.nombre ? "contacto-nombre-error" : undefined
              }
              required
            />
            {fieldErrors.nombre && (
              <p
                id="contacto-nombre-error"
                className="field-error"
                role="alert"
              >
                {fieldErrors.nombre}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="contacto-correo">Correo electrónico</label>
            <input
              id="contacto-correo"
              name="correo"
              type="email"
              value={formData.correo}
              onChange={handleChange}
              aria-invalid={fieldErrors.correo ? true : undefined}
              aria-describedby={
                fieldErrors.correo ? "contacto-correo-error" : undefined
              }
              required
            />
            {fieldErrors.correo && (
              <p
                id="contacto-correo-error"
                className="field-error"
                role="alert"
              >
                {fieldErrors.correo}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="contacto-asunto">Asunto</label>
            <input
              id="contacto-asunto"
              name="asunto"
              type="text"
              value={formData.asunto}
              onChange={handleChange}
              aria-invalid={fieldErrors.asunto ? true : undefined}
              aria-describedby={
                fieldErrors.asunto ? "contacto-asunto-error" : undefined
              }
              required
            />
            {fieldErrors.asunto && (
              <p
                id="contacto-asunto-error"
                className="field-error"
                role="alert"
              >
                {fieldErrors.asunto}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="contacto-mensaje">Mensaje</label>
            <textarea
              id="contacto-mensaje"
              name="mensaje"
              rows={6}
              value={formData.mensaje}
              onChange={handleChange}
              aria-invalid={fieldErrors.mensaje ? true : undefined}
              aria-describedby={
                fieldErrors.mensaje ? "contacto-mensaje-error" : undefined
              }
              required
            />
            {fieldErrors.mensaje && (
              <p
                id="contacto-mensaje-error"
                className="field-error"
                role="alert"
              >
                {fieldErrors.mensaje}
              </p>
            )}
          </div>

          <button type="submit" className="btn-submit" disabled={submitting}>
            {submitting ? "Enviando..." : "Enviar mensaje"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Contacto;
