
import { useMemo, useState } from "react";
import { useSignals } from "@preact/signals-react/runtime";
import { crearPresupuesto } from "./presupuesto";

export function App() {
  useSignals();

  const presupuesto = useMemo(() => crearPresupuesto(100), []);
  const [nuevoCoste, setNuevoCoste] = useState("25");
  const [mensaje, setMensaje] = useState("");

  const disponible = presupuesto.disponible.value;
  const costes = presupuesto.costes.value;

  function añadirCoste() {
    const coste = Number(nuevoCoste);

    if (!Number.isFinite(coste) || coste <= 0) {
      setMensaje("Introduce un coste mayor que cero.");
      return;
    }

    presupuesto.añadir(coste);
    setMensaje(`Se añadió un coste de ${coste}.`);
  }

  return (
    <main className="laboratorio">
      <header className="encabezado">
        <p className="etiqueta">NEXO · LABORATORIO 23</p>
        <h1>Reactividad y Signals</h1>
        <p>
          Un presupuesto independiente cuyo saldo disponible se deriva
          automáticamente de sus costes.
        </p>
      </header>

      <section className="panel saldo" aria-live="polite">
        <div>
          <span className="subtitulo">Presupuesto inicial</span>
          <strong>$100</strong>
        </div>

        <div>
          <span className="subtitulo">Disponible</span>
          <strong className={disponible < 0 ? "negativo" : "positivo"}>
            ${disponible}
          </strong>
        </div>
      </section>

      <section className="panel">
        <h2>Añadir coste</h2>

        <div className="controles">
          <label htmlFor="coste">Valor del coste</label>

          <input
            id="coste"
            type="number"
            min="1"
            step="1"
            value={nuevoCoste}
            onChange={(evento) => setNuevoCoste(evento.target.value)}
          />

          <button type="button" onClick={añadirCoste}>
            Añadir
          </button>
        </div>

        {mensaje && (
          <p className="mensaje" role="status">
            {mensaje}
          </p>
        )}
      </section>

      <section className="panel">
        <h2>Costes registrados ({costes.length})</h2>

        {costes.length === 0 ? (
          <p className="vacio">
            Todavía no hay costes. Añade uno para comenzar.
          </p>
        ) : (
          <ul className="lista-costes">
            {costes.map((coste: number, indice: number) => (
              <li key={`${indice}-${coste}`}>
                <span>
                  Coste {indice + 1}: ${coste}
                </span>

                <button
                  type="button"
                  className="secundario"
                  onClick={() => presupuesto.retirar(indice)}
                >
                  Retirar
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="nota">
        <h2>¿Qué demuestra este laboratorio?</h2>

        <ul>
          <li><code>signal</code> guarda la lista de costes.</li>
          <li><code>computed</code> deriva el disponible sin duplicar estado.</li>
          <li>Los cambios reemplazan el array; no lo mutan.</li>
          <li><code>useSignals()</code> conecta Signals con React.</li>
          <li>No se necesita <code>useEffect</code> para sincronizar el saldo.</li>
        </ul>

        <p>
          Comparación con el Context del proyecto: Context comparte estado
          entre componentes React; Signals permite derivar y observar valores
          reactivos directamente. Ambos enfoques pueden convivir, pero no hace
          falta copiar el saldo a otro estado con un efecto.
        </p>
      </section>
    </main>
  );
}
