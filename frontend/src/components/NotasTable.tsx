import type { Nota } from "../types";
import "../style/Table.css";

interface NotasTableProps {
  notas: Nota[];
  onEdit: (nota: Nota) => void;
  onDelete: (id: number) => void;
  deletingId?: number | null;
}

function NotasTable({
  notas,
  onEdit,
  onDelete,
  deletingId = null,
}: NotasTableProps) {
  return (
    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Estudiante</th>
            <th>Materia</th>
            <th>Calificación</th>
            <th>Fecha</th>
            <th>Acciones</th>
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
                <td>{new Date(nota.createdAt).toLocaleDateString()}</td>
                <td>
                  <button
                    type="button"
                    className="btn-edit"
                    onClick={() => onEdit(nota)}
                    aria-label={`Editar nota de ${nombreEstudiante} en ${nota.materia}`}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="btn-delete"
                    onClick={() => onDelete(nota.id)}
                    disabled={deletingId === nota.id}
                    aria-label={`Eliminar nota de ${nombreEstudiante} en ${nota.materia}`}
                  >
                    {deletingId === nota.id ? "Eliminando..." : "Eliminar"}
                  </button>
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
