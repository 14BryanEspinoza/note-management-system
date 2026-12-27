import Icon from "./Icon";
import type { Estudiante } from "../types";
import "../style/Table.css";

interface EstudiantesTableProps {
  estudiantes: Estudiante[];
  onEdit: (estudiante: Estudiante) => void;
  onDelete: (estudiante: Estudiante) => void;
  deletingId?: number | null;
}

function EstudiantesTable({
  estudiantes,
  onEdit,
  onDelete,
  deletingId = null,
}: EstudiantesTableProps) {
  return (
    <div
      className="table-wrapper"
      role="region"
      aria-label="Tabla de estudiantes"
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Scrollable region must be keyboard focusable (WCAG 2.1.1).
      tabIndex={0}
    >
      <table className="table">
        <caption className="sr-only">
          Listado de estudiantes con identificación, año, trimestre, correo y
          acciones
        </caption>
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Nombre</th>
            <th scope="col">Apellido</th>
            <th scope="col">Identificación</th>
            <th scope="col">Año</th>
            <th scope="col">Trimestre</th>
            <th scope="col">Correo</th>
            <th scope="col">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {estudiantes.map((est) => (
            <tr key={est.id}>
              <td>{est.id}</td>
              <td>{est.nombre}</td>
              <td>{est.apellido}</td>
              <td>{est.numeroIdentificacion}</td>
              <td>{est.anio}</td>
              <td>{est.trimestre}</td>
              <td>{est.correo || "—"}</td>
              <td>
                <div className="table-actions">
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => onEdit(est)}
                    aria-label={`Editar a ${est.nombre} ${est.apellido}`}
                  >
                    <Icon name="edit" size={14} />
                    Editar
                  </button>
                  <button
                    type="button"
                    className="btn btn--danger btn--sm"
                    onClick={() => onDelete(est)}
                    disabled={deletingId === est.id}
                    aria-label={`Eliminar a ${est.nombre} ${est.apellido}`}
                  >
                    <Icon name="trash" size={14} />
                    {deletingId === est.id ? "Eliminando..." : "Eliminar"}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default EstudiantesTable;
