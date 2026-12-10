import Link from "next/link";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { obtenerHeroes } from "../../lib/servicios";
import type { Heroe } from "../../../../packages/dominio/tipos";

type PaginaHeroes = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Heroe[];
};

type Props = { searchParams: Promise<{ pagina?: string }> };

export default async function Catalogo({ searchParams }: Props) {
  const parametros = await searchParams;
  const pagina = Math.max(1, Number(parametros.pagina) || 1);
  const datos = (await obtenerHeroes(pagina)) as PaginaHeroes;

  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <p>{datos.count} héroes en el catálogo · Página {pagina}</p>
      <FiltrosCatalogo heroes={datos.results} />
      <nav aria-label="Páginas del catálogo" className="paginacion">
        {datos.previous && <Link href={`/catalogo?pagina=${pagina - 1}`}>← Página anterior</Link>}
        {datos.next && <Link href={`/catalogo?pagina=${pagina + 1}`}>Página siguiente →</Link>}
      </nav>
    </main>
  );
}
