import { useCallback, useEffect, useState } from "react";
import NotasForm from "../components/NotasForm";
import NotasTable from "../components/NotasTable";
import { notasService } from "../services/api";
import type { Nota, NotaPayload } from "../types";
import "../style/PageContent.css";

function Notas() {
  const [notas, setNotas] = useState<Nota[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notaEditar, setNotaEditar] = useState<Nota | null>(null);

  const loadNotas = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await notasService.getAll();
      setNotas(data);
      setError(null);
    } catch (err) {
      setError("Error al cargar notas");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    notasService
      .getAll()
      .then(({ data }) => {
        if (!active) return;
        setNotas(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError("Error al cargar notas");
        console.error(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (formData: NotaPayload) => {
    try {
      if (notaEditar) {
        await notasService.update(notaEditar.id, formData);
      } else {
        await notasService.create(formData);
      }
      await loadNotas();
      setNotaEditar(null);
    } catch (err) {
      setError("Error al guardar nota");
      console.error(err);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("¿Está seguro de eliminar esta nota?")) {
      try {
        await notasService.delete(id);
        await loadNotas();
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

      <NotasForm
        key={notaEditar?.id ?? "new"}
        onSubmit={handleSubmit}
        notaEditar={notaEditar}
      />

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
