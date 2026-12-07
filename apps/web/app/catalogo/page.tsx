
import Link from "next/link";
import { EnlaceHeroe } from "../../components/EnlaceHeroe";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { obtenerHeroes } from "../../lib/servicios";
import type { Heroe } from "../../../../packages/dominio/tipos";

type PaginaHeroes = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Heroe[];
};

type Props = {
  searchParams: Promise<{ pagina?: string }>;
};

export default async function Catalogo({ searchParams }: Props) {
  const parametros = await searchParams;
  const pagina = Math.max(1, Number(parametros.pagina) || 1);

  const datos = (await obtenerHeroes(pagina)) as PaginaHeroes;
  const heroes = datos.results;

  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>

      <FiltrosCatalogo heroes={heroes} />

      <section aria-label="Héroes del catálogo">
        <h2>Héroes disponibles</h2>
        <p>Total de héroes: {datos.count}</p>
        <p>Página: {pagina}</p>

        <ul>
          {heroes.map((heroe) => (
            <li key={heroe.id}>
              <EnlaceHeroe
                heroe={{ id: heroe.id, nombre: heroe.nombre }}
              />
            </li>
          ))}
        </ul>

        <nav aria-label="Paginación">
          {datos.previous && (
            <Link href={`/catalogo?pagina=${pagina - 1}`}>
              ← Anterior
            </Link>
          )}

          {" "}

          {datos.next && (
            <Link href={`/catalogo?pagina=${pagina + 1}`}>
              Siguiente →
            </Link>
          )}
        </nav>
      </section>
    </main>
  );
}