import { useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { useCatalogo } from "./useCatalogo";

type Props = { onReclutar: (heroe: Heroe) => void; };

export function CatalogoPanel({ onReclutar }: Props) {
    const { estado, reintentar } = useCatalogo();
    const [busqueda, setBusqueda] = useState("");

    if (estado.estado === "cargando") {
        return (
            <section>
                <p role="status">Buscando héroes...</p>
            </section>
        );
    }

    if (estado.estado === "error") {
        return (
            <section>
                <p role="alert">{estado.mensaje}</p>
                <button onClick={reintentar}>Reintentar</button>
            </section>
        );
    }

    const heroesFiltrados = filtrarHeroes(estado.datos, busqueda);

    return (
        <section>
            <h2>{heroesFiltrados.length} héroes disponibles</h2>
            <input
                type="text"
                placeholder="Buscar héroe..."
                value={busqueda}
                onChange={(evento) => setBusqueda(evento.target.value)}
            />

            <div className="catalogo">
                {heroesFiltrados.map((heroe) => (
                    <TarjetaHeroe
                        key={heroe.id}
                        heroe={heroe}
                        onReclutar={onReclutar}
                    />
                ))}
            </div>
        </section>
    );
}