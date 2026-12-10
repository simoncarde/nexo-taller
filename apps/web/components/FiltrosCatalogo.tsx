"use client";

import type { Heroe } from "../../../packages/dominio/tipos";
import { Pendiente } from "./Pendiente";

import styles from "./FiltrosCatalogo.module.css";

type Props = {
  heroes?: Heroe[];
};

export function FiltrosCatalogo({ heroes = [] }: Props) {
  return (
    <section className={styles.contenedor}>
      <p className={styles.resumen}>
        Héroes recibidos del servidor: {heroes.length}
      </p>

      <Pendiente pasos={[4, 11]} titulo="Búsqueda y filtros">
        Usa filtrarHeroes (paso 4) sobre los héroes recibidos y
        serializarFiltros (paso 11) para escribir nombre y rol en la URL.
        Al abrir un enlace compartido, lee los filtros con useSearchParams.
      </Pendiente>
    </section>
  );
}
