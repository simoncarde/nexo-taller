
import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import {
  cargarMotorPotencia,
  calcularMediaJavaScript,
  type MotorPotencia,
} from "./potencia";
import { CatalogoPanel } from "./CatalogoPanel";
import { useEquipo } from "./EquipoContext";

const misiones = [
  {
    numero: "01",
    nombre: "Apagón en el puerto",
    descripcion: "Restablece la energía sin interrumpir la evacuación.",
    riesgo: "Riesgo moderado",
    presupuesto: 100,
    potencia: 180,
    roles: ["Vanguardia", "Control"],
    estilo: "mision-puerto",
  },
  {
    numero: "02",
    nombre: "Rescate en las alturas",
    descripcion: "Evacúa a los civiles y estabiliza la infraestructura.",
    riesgo: "Riesgo alto",
    presupuesto: 105,
    potencia: 195,
    roles: ["Control", "Soporte"],
    estilo: "mision-alturas",
  },
  {
    numero: "03",
    nombre: "La señal perdida",
    descripcion: "Localiza la fuente de la señal y recupera el enlace.",
    riesgo: "Riesgo crítico",
    presupuesto: 110,
    potencia: 210,
    roles: ["Soporte", "Vanguardia"],
    estilo: "mision-senal",
  },
];

export function App() {
  const { equipo, dispatch } = useEquipo();

  const [seleccionado, setSeleccionado] = useState<Heroe | null>(null);
  const [mensajeEquipo, setMensajeEquipo] = useState("");
  const [etiqueta, setEtiqueta] = useState("");
  const [motorPotencia, setMotorPotencia] = useState<MotorPotencia>({
    media: calcularMediaJavaScript,
    nombre: "JavaScript (respaldo)",
    tiempoCargaMs: 0,
  });

  useEffect(() => {
    let vigente = true;

    cargarMotorPotencia().then((resultado) => {
      if (vigente) {
        setMotorPotencia(resultado);
      }
    });

    return () => {
      vigente = false;
    };
  }, []);

  const manejarReclutamiento = (heroe: Heroe) => {
    if (equipo.some((integrante) => integrante.id === heroe.id)) {
      setMensajeEquipo("Este héroe ya forma parte de tu escuadrón.");
      return;
    }

    if (equipo.length >= 4) {
      setMensajeEquipo("Tu escuadrón alcanzó el máximo de cuatro héroes.");
      return;
    }

    dispatch({ type: "RECLUTAR", heroe });
    setSeleccionado(heroe);
    setMensajeEquipo(`${heroe.nombre} se ha unido al escuadrón.`);
  };

  const retirarHeroe = (heroe: Heroe) => {
    dispatch({ type: "RETIRAR", id: heroe.id });

    if (seleccionado?.id === heroe.id) {
      setSeleccionado(null);
    }

    setMensajeEquipo(`${heroe.nombre} ha abandonado el escuadrón.`);
  };

  const cargarEtiqueta = async () => {
    const modulo = await import("../../../packages/dominio/etiqueta");
    const resultado = modulo.crearEtiqueta(null);
    setEtiqueta(`${resultado.nombre} / ${resultado.presupuesto}`);
  };

  const vaciarEquipo = () => {
    dispatch({ type: "VACIAR" });
    setSeleccionado(null);
    setMensajeEquipo("El escuadrón se ha vaciado.");
  };

  const resumen = resumirEquipo(equipo);
  const potenciaEquipo = Math.round(
    equipo.reduce(
      (total, heroe) =>
        total +
        motorPotencia.media(
          heroe.fuerza,
          heroe.inteligencia,
          heroe.velocidad,
        ),
      0,
    ),
  );

  return (
    <div className="sitio-nexo">
      <nav className="barra-navegacion">
        <a className="marca" href="#inicio">
          <span className="marca-nombre">NEXO</span>
          <span className="marca-subtitulo">OPERATIONS NETWORK</span>
        </a>

        <div className="nav-enlaces">
          <a href="#misiones">Campaña</a>
          <a href="#equipo">
            Sala de mando{" "}
            <span className="contador-equipo">{equipo.length}</span>
          </a>
          <a href="#catalogo">El reto ↗</a>
        </div>

        <span className="estado-conexion">
          <span className="punto-conexion" />
          CENTRAL EN LÍNEA
        </span>
      </nav>

      <main className="contenido-principal">
        <section className="portada" id="inicio">
          <div className="portada-fondo" />
          <div className="portada-contenido">
            <p className="sobretitulo kicker">CIUDAD NEXO / SECTOR 07</p>

            <h1>
              El mañana
              <br />
              necesita
              <br />
              <span>un equipo.</span>
            </h1>

            <p className="portada-descripcion">
              Elige a quienes harán la diferencia.
              <br />
              Forma tu escuadrón. Protege la ciudad.
            </p>

            <a
              className="boton-principal boton-primario"
              href="#misiones"
            >
              Elegir una misión <span>↗</span>
            </a>
          </div>

          <div className="portada-pie">
            <span>01 / PROTOCOLO AMANECER</span>
            <span>18 AGENTES · 6 MISIONES</span>
          </div>
        </section>

        <section className="seccion-misiones" id="misiones">
          <div className="encabezado-seccion">
            <div>
              <p className="sobretitulo kicker">01 / EL OBJETIVO</p>
              <h2>La ciudad no espera.</h2>
            </div>

            <p className="texto-secundario">
              Conoce el objetivo y sus condiciones.
              <br />
              Abre una misión antes de reunir a tu equipo.
            </p>
          </div>

          <div className="rejilla-misiones">
            {misiones.map((mision) => (
              <article
                className="tarjeta-mision superficie"
                key={mision.numero}
              >
                <div className={`imagen-mision ${mision.estilo}`}>
                  <span className="etiqueta-riesgo">{mision.riesgo}</span>
                </div>

                <div className="contenido-mision">
                  <p className="numero-mision">
                    OPERACIÓN {mision.numero}
                  </p>
                  <h3>{mision.nombre}</h3>
                  <p className="descripcion-mision">
                    {mision.descripcion}
                  </p>

                  <div className="datos-mision">
                    <div>
                      <strong>2–4</strong>
                      <span>héroes</span>
                    </div>
                    <div>
                      <strong>{mision.presupuesto}</strong>
                      <span>créditos máx.</span>
                    </div>
                    <div>
                      <strong>{mision.potencia}</strong>
                      <span>potencia mín.</span>
                    </div>
                  </div>

                  <div className="roles-mision">
                    <span>Necesitas</span>
                    {mision.roles.map((rol) => (
                      <span className="etiqueta-rol" key={rol}>
                        {rol}
                      </span>
                    ))}
                  </div>

                  <a href="#catalogo" className="enlace-mision">
                    Ver briefing y requisitos <span>↗</span>
                  </a>
                </div>
              </article>
            ))}
          </div>

          <p className="nota-misiones">
            Misiones de muestra para la presentación visual de la central.
          </p>
        </section>

        <section className="seccion-catalogo" id="catalogo">
          <div className="encabezado-seccion encabezado-catalogo">
            <div>
              <p className="sobretitulo kicker">02 / RECLUTAMIENTO</p>
              <h2>Tu escuadrón empieza aquí.</h2>
            </div>
            <p className="texto-secundario">
              Explora los agentes disponibles
              <br />
              y reúne a tu equipo.
            </p>
          </div>

          {seleccionado && (
            <div className="aviso-seleccion superficie">
              Último agente reclutado:{" "}
              <strong>{seleccionado.nombre}</strong>
              <span>
                Puntuación:{" "}
                {Math.round(
                  motorPotencia.media(
                    seleccionado.fuerza,
                    seleccionado.inteligencia,
                    seleccionado.velocidad,
                  ),
                )}
              </span>
            </div>
          )}

          {mensajeEquipo && (
            <p className="mensaje-equipo" role="status">
              {mensajeEquipo}
            </p>
          )}

          <CatalogoPanel onReclutar={manejarReclutamiento} />
        </section>

        <section className="seccion-equipo" id="equipo">
          <div className="encabezado-seccion">
            <div>
              <p className="sobretitulo kicker">03 / SALA DE MANDO</p>
              <h2>Centro de operaciones.</h2>
            </div>
            <span className="contador-grande">
              {equipo.length.toString().padStart(2, "0")} / 04
            </span>
          </div>

          <div className="panel-equipo superficie">
            <p className="mensaje-equipo" role="status">
              Motor de potencia: <strong>{motorPotencia.nombre}</strong>
              {motorPotencia.tiempoCargaMs > 0 && (
                <>
                  {" "}· carga y transferencia:{" "}
                  {motorPotencia.tiempoCargaMs.toFixed(2)} ms
                </>
              )}
              {"error" in motorPotencia && motorPotencia.error && (
                <> · Motivo del respaldo: {motorPotencia.error}</>
              )}
            </p>

            <div className="estadisticas-equipo">
              <div>
                <span>Agentes reclutados</span>
                <strong>{equipo.length}</strong>
              </div>
              <div>
                <span>Coste total</span>
                <strong>{resumen.coste}</strong>
              </div>
              <div>
                <span>Potencia del equipo</span>
                <strong>{potenciaEquipo}</strong>
              </div>
            </div>

            <div className="integrantes-equipo">
              <div className="titulo-integrantes">
                <h3>Integrantes del escuadrón</h3>
                <span>
                  {resumen.roles.join(" · ") || "Sin roles asignados"}
                </span>
              </div>

              {equipo.length === 0 ? (
                <p className="equipo-vacio">
                  Todavía no tienes agentes. Recluta héroes desde el catálogo.
                </p>
              ) : (
                <div className="lista-integrantes">
                  {equipo.map((heroe) => (
                    <div className="integrante" key={heroe.id}>
                      <div>
                        <strong>{heroe.nombre}</strong>
                        <span>
                          {heroe.rol} · {heroe.coste} créditos
                        </span>
                      </div>
                      <button
                        className="boton-secundario"
                        onClick={() => retirarHeroe(heroe)}
                      >
                        Retirar
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="acciones-equipo">
                <button
                  className="boton-secundario"
                  onClick={vaciarEquipo}
                >
                  Vaciar escuadrón
                </button>
                <button
                  className="boton-principal boton-primario boton-etiqueta"
                  onClick={cargarEtiqueta}
                >
                  Generar etiqueta de misión
                </button>
              </div>

              {etiqueta && (
                <p className="resultado-etiqueta">
                  Etiqueta generada: <strong>{etiqueta}</strong>
                </p>
              )}
            </div>
          </div>
        </section>

        <footer className="pie-pagina">
          <span>UN UNIVERSO ORIGINAL</span>
          <strong>Distintos poderes. Un mismo propósito.</strong>
          <span>RETO 04 / FRONTEND</span>
        </footer>
      </main>
    </div>
  );
}
