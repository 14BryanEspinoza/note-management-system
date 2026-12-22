import type { Nota } from "../types";
import "../style/Table.css";

interface NotasTableProps {
  notas: Nota[];
  onEdit: (nota: Nota) => void;
  onDelete: (id: number) => void;
}

function NotasTable({ notas, onEdit, onDelete }: NotasTableProps) {
  return (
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
        {notas.map((nota) => (
          <tr key={nota.id}>
            <td>{nota.id}</td>
            <td>
              {nota.Estudiante?.nombre} {nota.Estudiante?.apellido}
            </td>
            <td>{nota.materia}</td>
            <td>{nota.calificacion}</td>
            <td>{new Date(nota.createdAt).toLocaleDateString()}</td>
            <td>
              <button className="btn-edit" onClick={() => onEdit(nota)}>
                Editar
              </button>
              <button className="btn-delete" onClick={() => onDelete(nota.id)}>
                Eliminar
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default NotasTable;
