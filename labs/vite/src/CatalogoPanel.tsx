import { useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { useCatalogo } from "./useCatalogo";

type Props = {
    onReclutar: (heroe: Heroe) => void;
};

export function CatalogoPanel({ onReclutar }: Props) {
    const { estado, reintentar } = useCatalogo();
    const [busqueda, setBusqueda] = useState("");

    if (estado.estado === "cargando") {
        return (
        <section className="estado-catalogo">
            <p role="status">Conectando con la central y buscando agentes...</p>
        </section>
        );
    }

    if (estado.estado === "error") {
        return (
        <section className="estado-catalogo">
            <p role="alert">{estado.mensaje}</p>
            <button className="boton-principal" onClick={reintentar}>
            Reintentar conexión
            </button>
        </section>
        );
    }

    const heroesFiltrados = filtrarHeroes(estado.datos, busqueda);

    return (
        <section className="panel-catalogo">
        <div className="controles-catalogo">
            <div>
            <h3>Agentes disponibles</h3>
            <p>Selecciona los integrantes de tu próximo escuadrón.</p>
            </div>

            <label className="buscador">
            <span>⌕</span>
            <input
                type="search"
                placeholder="Buscar agente..."
                value={busqueda}
                onChange={(evento) => setBusqueda(evento.target.value)}
            />
            </label>
        </div>

        <div className="resumen-catalogo">
            <span>{heroesFiltrados.length} AGENTES ENCONTRADOS</span>
            <span>CAPACIDAD DEL ESCUADRÓN: 04</span>
        </div>

        {heroesFiltrados.length === 0 ? (
            <p className="sin-resultados">
            No encontramos agentes con ese nombre.
            </p>
        ) : (
            <div className="catalogo">
            {heroesFiltrados.map((heroe) => (
                <TarjetaHeroe
                key={heroe.id}
                heroe={heroe}
                onReclutar={onReclutar}
                />
            ))}
            </div>
        )}
        </section>
    );
}