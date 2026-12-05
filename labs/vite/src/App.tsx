
import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { CatalogoSchema } from "../../../packages/dominio/esquemas";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { reclutarHeroe } from "../../../packages/dominio/reclutar";
import {
  cargarJson,
  calcularPuntuacion,
} from "../../../packages/dominio/cargar";

export function App() {
  const [estado, setEstado] = useState<EstadoCarga<Heroe[]>>({
    estado: "cargando",
  });

  const [intento, setIntento] = useState(0);
  const [seleccionado, setSeleccionado] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [equipo, setEquipo] = useState<Heroe[]>([]);
  const [mensajeEquipo, setMensajeEquipo] = useState("");
  const [etiqueta, setEtiqueta] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function cargarHeroes() {
      setEstado({ estado: "cargando" });

      try {
        const url =
          (import.meta.env.VITE_API_URL ||
            "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") +
          "/catalogo";

        const datos: unknown = await cargarJson(
          url,
          controller.signal
        );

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

  const manejarReclutamiento = (heroe: Heroe) => {
    if (equipo.some((integrante) => integrante.id === heroe.id)) {
      setMensajeEquipo("Este héroe ya está en tu equipo.");
      return;
    }

    if (equipo.length >= 4) {
      setMensajeEquipo("Tu equipo ya tiene el máximo de 4 héroes.");
      return;
    }

    setEquipo((actual) => reclutarHeroe(actual, heroe));
    setSeleccionado(heroe.nombre);
    setMensajeEquipo(`${heroe.nombre} se ha unido al equipo.`);
  };

  const cargarEtiqueta = async () => {
    const modulo = await import("../../../packages/dominio/etiqueta");
    const resultado = modulo.crearEtiqueta(null);

    setEtiqueta(`${resultado.nombre} / ${resultado.presupuesto}`);
  };

  const heroeSeleccionado =
    estado.estado === "listo"
      ? estado.datos.find((heroe) => heroe.nombre === seleccionado)
      : undefined;

  const resumen = resumirEquipo(equipo);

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
          <button onClick={() => setIntento((n) => n + 1)}>
            Reintentar
          </button>
        </div>
      )}

      {estado.estado === "listo" && (
        <>
          <h2>
            {filtrarHeroes(estado.datos, busqueda).length} héroes disponibles
          </h2>

          <input
            type="text"
            placeholder="Buscar héroe..."
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
          />

          <div className="catalogo">
            {filtrarHeroes(estado.datos, busqueda).map((heroe) => (
              <TarjetaHeroe
                key={heroe.id}
                heroe={heroe}
                onReclutar={manejarReclutamiento}
              />
            ))}
          </div>

          {seleccionado && (
            <>
              <p>Último héroe seleccionado: {seleccionado}</p>

              {heroeSeleccionado && (
                <p>
                  Puntuación: {calcularPuntuacion(heroeSeleccionado)}
                </p>
              )}
            </>
          )}

          {mensajeEquipo && (
            <p role="status">{mensajeEquipo}</p>
          )}

          <section>
            <h2>Mi equipo NEXO</h2>

            <p>Héroes reclutados: {equipo.length}</p>
            <p>Coste total: {resumen.coste} créditos</p>
            <p>Potencia del equipo: {resumen.potencia}</p>
            <p>Roles: {resumen.roles.join(", ") || "Ninguno"}</p>

            <h3>Integrantes</h3>

            {equipo.length === 0 ? (
              <p>Aún no has reclutado héroes.</p>
            ) : (
              <ul>
                {equipo.map((heroe) => (
                  <li key={heroe.id}>
                    {heroe.nombre} — {heroe.rol}
                  </li>
                ))}
              </ul>
            )}

            <button
              onClick={() => {
                setEquipo([]);
                setSeleccionado("");
                setMensajeEquipo("El equipo se ha vaciado.");
              }}
            >
              Vaciar equipo
            </button>

            <h3>Etiquetas de misión</h3>

            <button onClick={cargarEtiqueta}>
              Generar etiqueta de misión
            </button>

            {etiqueta && <p>Etiqueta: {etiqueta}</p>}
          </section>
        </>
      )}
    </main>
  );
}