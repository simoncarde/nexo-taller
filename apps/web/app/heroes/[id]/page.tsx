
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pendiente } from "../../../components/Pendiente";

type Props = {
  params: Promise<{ id: string }>;
};

// Expediente de un héroe. La ruta funciona al abrirla o recargarla directamente.
export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  const idNumerico = Number(id);

  // El ID debe ser un entero positivo.
  if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
    notFound();
  }

  return (
    <main className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>

      <h1>Expediente {idNumerico}</h1>

      <Pendiente pasos={[17, 5]} titulo="Datos del héroe">
        Consulta obtenerHeroe({idNumerico}) (paso 17). Si la API responde
        404, llama a notFound(). Muestra retrato, rol, coste y estadísticas
        recorriendo el objeto (paso 5).
      </Pendiente>
    </main>
  );
}
