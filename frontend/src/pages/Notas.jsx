import React, { useEffect, useState } from "react";
import NotasForm from "../components/NotasForm";
import NotasTable from "../components/NotasTable";
import { notasService } from "../services/api";
import "../style/PageContent.css";

function Notas() {
  const [notas, setNotas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notaEditar, setNotaEditar] = useState(null);

  useEffect(() => {
    loadNotas();
  }, []);

  const loadNotas = async () => {
    try {
      setLoading(true);
      const response = await notasService.getAll();
      setNotas(response.data);
      setError(null);
    } catch (err) {
      setError("Error al cargar notas");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      if (notaEditar) {
        await notasService.update(notaEditar.id, formData);
      } else {
        await notasService.create(formData);
      }
      loadNotas();
      setNotaEditar(null);
    } catch (err) {
      setError("Error al guardar nota");
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("¿Está seguro de eliminar esta nota?")) {
      try {
        await notasService.delete(id);
        loadNotas();
      } catch (err) {
        setError("Error al eliminar nota");
        console.error(err);
      }
    }
  };

  return (
    <div className="page-content">
      <h1>Gestión de Notas</h1>

      {error && <div className="alert-error">{error}</div>}

      <NotasForm onSubmit={handleSubmit} notaEditar={notaEditar} />

      {loading ? (
        <p>Cargando...</p>
      ) : (
        <NotasTable
          notas={notas}
          onEdit={setNotaEditar}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

export default Notas;
