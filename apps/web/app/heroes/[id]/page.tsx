
import Link from "next/link";
import { notFound } from "next/navigation";
import { obtenerHeroe } from "../../../lib/servicios";
import type { Heroe } from "../../../../../packages/dominio/tipos";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  const idNumerico = Number(id);

  if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
    notFound();
  }

  let heroe: Heroe;

  try {
    heroe = (await obtenerHeroe(idNumerico)) as Heroe;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      error.status === 404
    ) {
      notFound();
    }

    throw error;
  }

  return (
    <main className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>

      <h1>{heroe.nombre}</h1>
      <p>Rol: {heroe.rol}</p>
      <p>Coste: {heroe.coste}</p>
      <p>Fuerza: {heroe.fuerza}</p>
      <p>Inteligencia: {heroe.inteligencia}</p>
      <p>Velocidad: {heroe.velocidad}</p>

      {heroe.arte && (
        <p>Retrato: {heroe.arte.retrato}</p>
      )}
    </main>
  );
}
