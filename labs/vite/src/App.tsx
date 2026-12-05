
import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { CatalogoSchema } from "../../../packages/dominio/esquemas";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";

export function App() {
  const [estado, setEstado] = useState<EstadoCarga<Heroe[]>>({
    estado: "cargando",
  });

  const [intento, setIntento] = useState(0);
  const [seleccionado, setSeleccionado] = useState("");
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function cargarHeroes() {
      setEstado({ estado: "cargando" });

      try {
        const respuesta = await fetch(
          (import.meta.env.VITE_API_URL ||
            "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") +
            "/catalogo",
          { signal: controller.signal }
        );

        if (!respuesta.ok) {
          throw new Error("No pudimos cargar los héroes");
        }

        const datos: unknown = await respuesta.json();
        const resultado = CatalogoSchema.safeParse(datos);

        if (!resultado.success) {
          throw new Error("El catálogo recibido tiene datos inválidos");
        }

        setEstado({
          estado: "listo",
          datos: resultado.data.heroes,
        });
      } catch (error) {
        if (controller.signal.aborted) return;

        setEstado({
          estado: "error",
          mensaje:
            error instanceof Error
              ? error.message
              : "Error desconocido",
        });
      }
    }

    cargarHeroes();

    return () => controller.abort();
  }, [intento]);

  return (
    <main>
      <header>
        <p>RETO 04 / MI LABORATORIO</p>
        <h1>NEXO</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
      </header>

      {estado.estado === "cargando" && (
        <p role="status">Buscando héroes…</p>
      )}

      {estado.estado === "error" && (
        <div role="alert">
          <p>{estado.mensaje}</p>
          <button onClick={() => setIntento(n => n + 1)}>
            Reintentar
          </button>
        </div>
      )}

      {estado.estado === "listo" && (
        <>
          <h2>{filtrarHeroes(estado.datos, busqueda).length} héroes disponibles</h2>
          <input
          type="text"
          placeholder="Buscar héroe..."
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
          />

          <div className="catalogo">
            {filtrarHeroes(estado.datos, busqueda).map(heroe => (
              <TarjetaHeroe
                key={heroe.id}
                heroe={heroe}
                onReclutar={(heroe) => setSeleccionado(heroe.nombre)}
              />
            ))}
          </div>

          {seleccionado && (
            <p>Héroe seleccionado: {seleccionado}</p>
          )}
        </>
      )}
    </main>
  );
}
