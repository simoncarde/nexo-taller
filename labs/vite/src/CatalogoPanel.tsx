import { useRef, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { useCatalogo } from "./useCatalogo";
import { EstadoCatalogo } from "./EstadoCatalogo";
import { normalizarIds } from "../../../packages/dominio/normalizarIds";

type Props = {
  onReclutar: (heroe: Heroe) => void;
};

export function CatalogoPanel({ onReclutar }: Props) {
  const { estado, reintentar } = useCatalogo();
  const [busqueda, setBusqueda] = useState("");
  const [mensajeImportacion, setMensajeImportacion] = useState("");
  const entradaArchivo = useRef<HTMLInputElement>(null);

  if (estado.estado === "cargando") {
    return (
      <section className="estado-catalogo">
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

      <div className="importar-seleccion">
        <label htmlFor="archivo-seleccion">
          Importar selección (archivo JSON con un arreglo de IDs)
        </label>
        <input
          ref={entradaArchivo}
          id="archivo-seleccion"
          type="file"
          accept="application/json,.json"
          onChange={async (evento) => {
            const archivo = evento.target.files?.[0];
            if (!archivo) return;

            try {
              const contenido: unknown = JSON.parse(await archivo.text());
              if (!Array.isArray(contenido)) {
                setMensajeImportacion(
                  "El archivo debe contener un arreglo de identificadores.",
                );
                return;
              }

              const ids = normalizarIds(contenido);
              if (ids.length === 0) {
                setMensajeImportacion(
                  "No se encontraron IDs válidos en el archivo.",
                );
                return;
              }

              const heroesEncontrados = ids
                .map((id) => estado.datos.find((heroe) => heroe.id === id))
                .filter((heroe): heroe is Heroe => heroe !== undefined);
              const idsNoEncontrados = ids.filter(
                (id) => !estado.datos.some((heroe) => heroe.id === id),
              );

              heroesEncontrados.forEach(onReclutar);
              const detalle = idsNoEncontrados.length
                ? ` No se encontraron estos IDs: ${idsNoEncontrados.join(", ")}.`
                : "";
              setMensajeImportacion(
                `Se procesaron ${heroesEncontrados.length} de ${ids.length} IDs válidos.${detalle}`,
              );
            } catch {
              setMensajeImportacion(
                "No se pudo leer el archivo. Comprueba que contenga JSON válido.",
              );
            } finally {
              // Permite volver a seleccionar el mismo archivo.
              evento.target.value = "";
            }
          }}
        />
        {mensajeImportacion && (
          <p className="mensaje-equipo" role="status">
            {mensajeImportacion}
          </p>
        )}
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
