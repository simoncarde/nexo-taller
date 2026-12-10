import Image from "next/image";
import Link from "next/link";
import type { LugarCatalogo, MisionCatalogo } from "../lib/catalogoServidor";
import { IMAGEN_MISION_NEXO } from "../lib/imagenes";
import styles from "./TarjetaMision.module.css";

export function TarjetaMision({ mision, lugar }: { mision: MisionCatalogo; lugar?: LugarCatalogo }) {
  const minimo = Math.max(2, new Set(mision.rolesRequeridos).size);
  const numero = new Intl.NumberFormat("es-CO");
  return (
    <li className={styles.item}>
      <article className={styles.tarjeta}>
        <div className={styles.imagen}>
          <Image src={IMAGEN_MISION_NEXO} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw" className={styles.foto} />
          <span className={styles.riesgo}>{mision.riesgo || "Operación"}</span>
          {lugar && <span className={styles.lugar}>{lugar.nombre}</span>}
        </div>
        <div className={styles.contenido}>
          <p className={styles.operacion}>Operación {String(mision.id).padStart(2, "0")}</p>
          <h3 className={styles.nombre}>{mision.nombre}</h3>
          <p className={styles.descripcion}>{mision.descripcion || "Prepara un equipo para esta operación."}</p>
          <dl className={styles.metricas}>
            <div><dt>Héroes</dt><dd>{minimo}–4</dd></div>
            <div><dt>Créditos máx.</dt><dd>{numero.format(mision.presupuesto)}</dd></div>
            <div><dt>Potencia mín.</dt><dd>{numero.format(mision.objetivo)}</dd></div>
          </dl>
          <div className={styles.requisitos}><span>Necesitas</span><ul>{mision.rolesRequeridos.map((rol) => <li key={rol}>{rol}</li>)}</ul></div>
          <Link className={styles.accion} href={`/formacion/${mision.id}`}>Formar equipo para esta misión <span aria-hidden="true">↗</span></Link>
        </div>
      </article>
    </li>
  );
}
