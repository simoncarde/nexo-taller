
import Link from "next/link";
import { FiltrosCatalogo } from "../../../components/FiltrosCatalogo";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { Pendiente } from "../../../components/Pendiente";
import { obtenerHeroes } from "../../../lib/servicios";
import type { Heroe } from "../../../../../packages/dominio/tipos";

type Props = {
  params: Promise<{ id: string }>;
};

type PaginaHeroes = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Heroe[];
};

export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);

  const datos = (await obtenerHeroes(1)) as PaginaHeroes;
  const heroes = datos.results;

  return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones</p>
      <h1>Formación · misión {id}</h1>

      <Pendiente pasos={[22, 12]} titulo="Briefing de la misión">
        Consulta la misión con consultarMision(misionId) por GraphQL
        (paso 22) y muestra nombre, lugar, presupuesto, objetivo y roles.
      </Pendiente>

      <div className="dos-columnas">
        <section aria-label="Héroes disponibles">
          <FiltrosCatalogo heroes={heroes} />

          <Pendiente pasos={[17, 25]} titulo="Héroes para reclutar">
            Reutiliza la lista del catálogo con TarjetaHeroe.
          </Pendiente>
        </section>

        <PanelEquipo misionId={misionId} />
      </div>
    </main>
  );
}