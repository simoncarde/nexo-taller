import { useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { useCatalogo } from "./useCatalogo";
import { EstadoCatalogo } from "./EstadoCatalogo";

type Props = {
  onReclutar: (heroe: Heroe) => void;
};

export function CatalogoPanel({ onReclutar }: Props) {
  const { estado, reintentar, actualizar, metricas } = useCatalogo();
  const [busqueda, setBusqueda] = useState("");

  const controles = (
    <div className="acciones-catalogo">
      <div className="metricas-catalogo" aria-live="polite">
        <span>Solicitudes al servidor: <strong>{metricas.peticiones}</strong></span>
        <span>
          Última petición:{" "}
          <strong>
            {metricas.tiempoUltimaPeticionMs === null
              ? "—"
              : `${metricas.tiempoUltimaPeticionMs.toFixed(2)} ms`}
          </strong>
        </span>
        <span>
          Fuente: <strong>{metricas.origen === "red"
            ? "servidor"
            : metricas.origen === "caché"
              ? "caché en memoria"
              : "pendiente"}</strong>
        </span>
      </div>
      <button
        type="button"
        className="boton-actualizar-catalogo"
        onClick={actualizar}
        disabled={estado.estado === "cargando"}
      >
        Actualizar
      </button>
    </div>
  );

  if (estado.estado === "cargando") {
    return (
      <section className="estado-catalogo">
        {controles}
        <EstadoCatalogo
          estado="cargando"
          heroes={[]}
          onReintentar={reintentar}
          onSeleccionar={() => undefined}
        />
      </section>
    );
  }

  if (estado.estado === "error") {
    return (
      <section className="estado-catalogo">
        {controles}
        <EstadoCatalogo
          estado="error"
          heroes={[]}
          error={estado.mensaje}
          onReintentar={reintentar}
          onSeleccionar={() => undefined}
        />
      </section>
    );
  }

  const heroesFiltrados = filtrarHeroes(estado.datos, busqueda);

  return (
    <section className="panel-catalogo">
      {controles}
      <div className="controles-catalogo">
        <div>
          <h3>Agentes disponibles</h3>
          <p>Selecciona los integrantes de tu próximo escuadrón.</p>
        </div>

        <label className="buscador">
          <span aria-hidden="true">⌕</span>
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
        estado.datos.length === 0 ? (
          <EstadoCatalogo
            estado="listo"
            heroes={[]}
            onReintentar={reintentar}
            onSeleccionar={() => undefined}
          />
        ) : (
          <p className="sin-resultados">
            No encontramos agentes con ese nombre.
          </p>
        )
      ) : (
        <>
          <details className="selector-accesible-catalogo">
            <summary>Ver selección accesible de agentes</summary>
            <EstadoCatalogo
              estado="listo"
              heroes={heroesFiltrados}
              onReintentar={reintentar}
              onSeleccionar={(id) => {
                const heroe = heroesFiltrados.find(
                  (elemento) => elemento.id === id,
                );
                if (heroe) onReclutar(heroe);
              }}
            />
          </details>

          <div className="catalogo">
            {heroesFiltrados.map((heroe) => (
              <TarjetaHeroe
                key={heroe.id}
                heroe={heroe}
                onReclutar={onReclutar}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
