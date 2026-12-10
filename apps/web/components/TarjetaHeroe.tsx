"use client";

import type { CSSProperties } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import styles from "./TarjetaHeroe.module.css";

type Props = { heroe: Heroe; onReclutar: (heroe: Heroe) => void; seleccionada?: boolean };

export function TarjetaHeroe({ heroe, onReclutar, seleccionada = false }: Props) {
  const arte = heroe.arte;
  const estiloRetrato: CSSProperties = arte ? {
    backgroundImage: `url("${arte.retrato}")`,
    backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
    backgroundPosition: `${arte.columnas > 1 ? (arte.columna / (arte.columnas - 1)) * 100 : 0}% ${arte.filas > 1 ? (arte.fila / (arte.filas - 1)) * 100 : 0}%`,
  } : {};
  return (
    <article className={`${styles.tarjeta} ${seleccionada ? styles.seleccionada : ""}`}>
      <div className={styles.abrirExpediente} style={estiloRetrato} role="img" aria-label={`Retrato de ${heroe.nombre}`}>
        <span className={styles.rol}>{heroe.rol}</span><span className={styles.verExpediente}>AGENTE N.º {String(heroe.id).padStart(2, "0")}</span>
      </div>
      <div className={styles.cuerpo}>
        <div className={styles.identidad}><div><p className={styles.poder}>AGENTE / {heroe.rol}</p><h3 className={styles.nombre}>{heroe.nombre}</h3></div><p className={styles.coste}>{heroe.coste}<small>créditos</small></p></div>
        <dl className={styles.estadisticas}>{([["Fuerza", heroe.fuerza], ["Intelecto", heroe.inteligencia], ["Velocidad", heroe.velocidad]] as const).map(([nombre, valor]) => <div key={nombre}><dt>{nombre}<strong>{valor}</strong></dt><dd><span style={{ width: `${Math.min(100, Math.max(0, valor))}%` }} /></dd></div>)}</dl>
        <button className={`boton-primario ${styles.botonReclutar}`} type="button" onClick={() => onReclutar(heroe)} aria-pressed={seleccionada}>{seleccionada ? "Retirar del equipo" : "Reclutar agente ↗"}</button>
      </div>
    </article>
  );
}
