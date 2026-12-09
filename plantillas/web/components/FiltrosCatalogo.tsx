"use client";

import type { Heroe } from "../../../packages/dominio/tipos";
import { Pendiente } from "./Pendiente";

type Props = {
  heroes?: Heroe[];
};

export function FiltrosCatalogo({ heroes = [] }: Props) {
  return (
    <section>
      <p>{heroes.length} héroes recibidos del servidor.</p>

      <Pendiente pasos={[4, 11]} titulo="Búsqueda y filtros">
        Usa filtrarHeroes (paso 4) sobre los héroes recibidos y
        serializarFiltros (paso 11) para escribir nombre y rol en la URL.
        Al abrir un enlace compartido, lee los filtros con useSearchParams.
      </Pendiente>
    </section>
  );
}
