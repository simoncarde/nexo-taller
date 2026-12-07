"use client";

import type { CSSProperties } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";

type Props = {
    heroe: Heroe;
    onReclutar: (heroe: Heroe) => void;
    };

    export function TarjetaHeroe({ heroe, onReclutar }: Props) {
    const arte = heroe.arte;

    const estiloRetrato: CSSProperties = arte
        ? {
            backgroundImage: `url("${arte.retrato}")`,
            backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
            backgroundPosition: `${
            arte.columnas > 1
                ? (arte.columna / (arte.columnas - 1)) * 100
                : 0
            }% ${
            arte.filas > 1
                ? (arte.fila / (arte.filas - 1)) * 100
                : 0
            }%`,
        }
        : {};

    return (
        <article className="tarjeta-heroe">
        <div
            className={`retrato ${arte ? "retrato-con-arte" : "retrato-respaldo"}`}
            style={estiloRetrato}
            aria-label={`Retrato de ${heroe.nombre}`}
            role="img"
        >
            <span className="insignia-agente">{heroe.rol}</span>
        </div>

        <div className="ficha">
            <div className="ficha-superior">
            <span>AGENTE N.º {String(heroe.id).padStart(2, "0")}</span>
            <span className="estado-agente">DISPONIBLE</span>
            </div>

            <h3>{heroe.nombre}</h3>

            <div className="datos-heroe">
            <span>{heroe.rol}</span>
            <strong>{heroe.coste} créditos</strong>
            </div>

            <div className="atributos-heroe">
            <span>
                FUE <strong>{heroe.fuerza}</strong>
            </span>
            <span>
                INT <strong>{heroe.inteligencia}</strong>
            </span>
            <span>
                VEL <strong>{heroe.velocidad}</strong>
            </span>
            </div>

            <button
            className="boton-reclutar"
            type="button"
            onClick={() => onReclutar(heroe)}
            >
            Reclutar agente <span>↗</span>
            </button>
        </div>
        </article>
    );
}