import Icon from "./Icon";
import type { Nota } from "../types";
import "../style/Table.css";

interface NotasTableProps {
  notas: Nota[];
  onEdit: (nota: Nota) => void;
  onDelete: (nota: Nota) => void;
  deletingId?: number | null;
}

const formatFecha = (value: string): string => {
  const fecha = new Date(value);
  if (Number.isNaN(fecha.getTime())) return "Fecha no disponible";
  return fecha.toLocaleDateString("es-NI", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

function NotasTable({
  notas,
  onEdit,
  onDelete,
  deletingId = null,
}: NotasTableProps) {
  return (
    <div
      className="table-wrapper"
      role="region"
      aria-label="Tabla de notas"
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Scrollable region must be keyboard focusable (WCAG 2.1.1).
      tabIndex={0}
    >
      <table className="table">
        <caption className="sr-only">
          Listado de notas con estudiante, materia, calificación, fecha y
          acciones
        </caption>
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Estudiante</th>
            <th scope="col">Materia</th>
            <th scope="col">Calificación</th>
            <th scope="col">Fecha</th>
            <th scope="col">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {notas.map((nota) => {
            const nombreEstudiante = nota.Estudiante
              ? `${nota.Estudiante.nombre} ${nota.Estudiante.apellido}`
              : `Estudiante #${nota.estudianteId}`;
            return (
              <tr key={nota.id}>
                <td>{nota.id}</td>
                <td>{nombreEstudiante}</td>
                <td>{nota.materia}</td>
                <td>{nota.calificacion}</td>
                <td>{formatFecha(nota.createdAt)}</td>
                <td>
                  <div className="table-actions">
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => onEdit(nota)}
                      aria-label={`Editar nota de ${nombreEstudiante} en ${nota.materia}`}
                    >
                      <Icon name="edit" size={14} />
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn btn--danger btn--sm"
                      onClick={() => onDelete(nota)}
                      disabled={deletingId === nota.id}
                      aria-label={`Eliminar nota de ${nombreEstudiante} en ${nota.materia}`}
                    >
                      <Icon name="trash" size={14} />
                      {deletingId === nota.id ? "Eliminando..." : "Eliminar"}
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default NotasTable;
