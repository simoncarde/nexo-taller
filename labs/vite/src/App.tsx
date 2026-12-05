import { useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { calcularPuntuacion } from "../../../packages/dominio/cargar";
import { CatalogoPanel } from "./CatalogoPanel";
import { useEquipo } from "./EquipoContext";

export function App() {
  const { equipo, dispatch } = useEquipo();

  const [seleccionado, setSeleccionado] = useState<Heroe | null>(null);
  const [mensajeEquipo, setMensajeEquipo] = useState("");
  const [etiqueta, setEtiqueta] = useState("");
  const [mostrarCatalogo, setMostrarCatalogo] = useState(true);

  const manejarReclutamiento = (heroe: Heroe) => {
    if (equipo.some((integrante) => integrante.id === heroe.id)) {
      setMensajeEquipo("Este héroe ya está en tu equipo.");
      return;
    }

    if (equipo.length >= 4) {
      setMensajeEquipo("Tu equipo ya tiene el máximo de 4 héroes.");
      return;
    }

    dispatch({ type: "RECLUTAR", heroe });
    setSeleccionado(heroe);
    setMensajeEquipo(`${heroe.nombre} se ha unido al equipo.`);
  };

  const cargarEtiqueta = async () => {
    const modulo = await import("../../../packages/dominio/etiqueta");
    const resultado = modulo.crearEtiqueta(null);

    setEtiqueta(`${resultado.nombre} / ${resultado.presupuesto}`);
  };

  const retirarHeroe = (heroe: Heroe) => {
    dispatch({
      type: "RETIRAR",
      id: heroe.id,
    });

    if (seleccionado?.id === heroe.id) {
      setSeleccionado(null);
    }

    setMensajeEquipo(`${heroe.nombre} ha sido retirado del equipo.`);
  };

  const resumen = resumirEquipo(equipo);

  return (
    <main>
      <header>
        <p>RETO 04 / MI LABORATORIO</p>
        <h1>NEXO</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
      </header>

      <section>
        <h2>Catálogo de héroes</h2>

        <button
          onClick={() => setMostrarCatalogo((actual) => !actual)}
        >
          {mostrarCatalogo ? "Desmontar catálogo" : "Mostrar catálogo"}
        </button>

        {mostrarCatalogo && (
          <CatalogoPanel onReclutar={manejarReclutamiento} />
        )}
      </section>

      {seleccionado && (
        <p>
          Último héroe seleccionado: {seleccionado.nombre}
          {" · "}
          Puntuación: {calcularPuntuacion(seleccionado)}
        </p>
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

                {" "}

                <button onClick={() => retirarHeroe(heroe)}>
                  Retirar
                </button>
              </li>
            ))}
          </ul>
        )}

        <button
          onClick={() => {
            dispatch({ type: "VACIAR" });
            setSeleccionado(null);
            setMensajeEquipo("El equipo se ha vaciado.");
          }}
        >
          Vaciar equipo
        </button>

        <h3>Etiquetas de misión</h3>

        <button onClick={cargarEtiqueta}>
          Generar etiqueta de misión
        </button>

        {etiqueta && (
          <p>Etiqueta: {etiqueta}</p>
        )}
      </section>
    </main>
  );
}