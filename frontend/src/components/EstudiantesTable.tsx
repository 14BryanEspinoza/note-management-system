import type { Estudiante } from "../types";
import "../style/Table.css";

interface EstudiantesTableProps {
  estudiantes: Estudiante[];
  onEdit: (estudiante: Estudiante) => void;
  onDelete: (id: number) => void;
}

function EstudiantesTable({
  estudiantes,
  onEdit,
  onDelete,
}: EstudiantesTableProps) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Nombre</th>
          <th>Apellido</th>
          <th>Identificación</th>
          <th>Año</th>
          <th>Trimestre</th>
          <th>Correo</th>
          <th>Acciones</th>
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
            <td>{est.correo}</td>
            <td>
              <button className="btn-edit" onClick={() => onEdit(est)}>
                Editar
              </button>
              <button className="btn-delete" onClick={() => onDelete(est.id)}>
                Eliminar
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default EstudiantesTable;
