
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSesion } from "@/context/sesion";

import {
  listarEquipos,
  obtenerEquipo,
  crearEquipo,
  reemplazarEquipo,
  actualizarEquipo,
  eliminarEquipo,
  listarAsignaciones,
  obtenerAsignacion,
  crearAsignacion,
  reemplazarAsignacion,
  actualizarAsignacion,
  eliminarAsignacion,
} from "@/lib/operaciones";

type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

type Asignacion = {
  id: number;
  usuarioId: number;
  equipoId: number;
  misionId: number;
};

type EntradaEquipo = {
  nombre: string;
  integrantes: number[];
};

type EntradaAsignacion = {
  equipoId: number;
  misionId: number;
};

export default function MisEquipos() {
  const { sesion } = useSesion();

  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [asignaciones, setAsignaciones] = useState<Asignacion[]>([]);

  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [detalle, setDetalle] = useState<unknown>(null);

  const [nombre, setNombre] = useState("");
  const [integrantes, setIntegrantes] = useState("");

  const [equipoAsignacion, setEquipoAsignacion] = useState("");
  const [misionAsignacion, setMisionAsignacion] = useState("");

  // Consulta los equipos y las asignaciones.
  const cargarDatos = useCallback(async (token: string) => {
    try {
      const [respuestaEquipos, respuestaAsignaciones] = await Promise.all([
        listarEquipos(token),
        listarAsignaciones(token),
      ]);

      if (
        !Array.isArray(respuestaEquipos) ||
        !Array.isArray(respuestaAsignaciones)
      ) {
        throw new Error("La API no devolvió listas válidas.");
      }

      setEquipos(respuestaEquipos as Equipo[]);
      setAsignaciones(respuestaAsignaciones as Asignacion[]);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible consultar los datos."
      );
    } finally {
      setCargando(false);
    }
  }, []);

  // Carga inicial cuando existe una sesión.
  useEffect(() => {
    const tokenActual = sesion?.token;

    if (!tokenActual) {
      return;
    }

    let cancelado = false;

    async function cargarInicial(token: string) {
      try {
        const [respuestaEquipos, respuestaAsignaciones] =
          await Promise.all([
            listarEquipos(token),
            listarAsignaciones(token),
          ]);

        if (cancelado) return;

        if (
          !Array.isArray(respuestaEquipos) ||
          !Array.isArray(respuestaAsignaciones)
        ) {
          throw new Error("La API no devolvió listas válidas.");
        }

        setEquipos(respuestaEquipos as Equipo[]);
        setAsignaciones(respuestaAsignaciones as Asignacion[]);
        setError("");
      } catch (err) {
        if (cancelado) return;

        setError(
          err instanceof Error
            ? err.message
            : "No fue posible consultar los datos."
        );
      } finally {
        if (!cancelado) {
          setCargando(false);
        }
      }
    }

    void cargarInicial(tokenActual);

    return () => {
      cancelado = true;
    };
  }, [sesion?.token]);

  // Actualiza las dos listas manualmente.
  async function consultarDatos() {
    const token = sesion?.token;

    if (!token) return;

    setCargando(true);
    await cargarDatos(token);
  }

  // Convierte los IDs escritos en el formulario en un array.
  function interpretarIntegrantes(valor: string): number[] {
    return valor
      .split(",")
      .map((id) => Number(id.trim()))
      .filter((id) => Number.isInteger(id) && id > 0);
  }

  // Ejecuta una operación y vuelve a consultar la API.
  async function ejecutarOperacion(
    operacion: () => Promise<unknown>
  ) {
    setProcesando(true);
    setError("");
    setMensaje("");
    setDetalle(null);

    try {
      const resultado = await operacion();

      setDetalle(resultado ?? "Operación completada sin contenido.");
      setMensaje("Operación completada correctamente.");

      const token = sesion?.token;

      if (token) {
        await cargarDatos(token);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible completar la operación."
      );
    } finally {
      setProcesando(false);
    }
  }

  // Crear equipo.
  async function manejarCrearEquipo(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const token = sesion?.token;
    if (!token) return;

    const datos: EntradaEquipo = {
      nombre: nombre.trim(),
      integrantes: interpretarIntegrantes(integrantes),
    };

    if (!datos.nombre || datos.integrantes.length === 0) {
      setError("Ingresa un nombre y al menos un integrante válido.");
      return;
    }

    await ejecutarOperacion(() => crearEquipo(token, datos));

    setNombre("");
    setIntegrantes("");
  }

  // Consultar equipo por ID.
  async function manejarConsultarEquipo(id: number) {
    const token = sesion?.token;
    if (!token) return;

    await ejecutarOperacion(() => obtenerEquipo(token, id));
  }

  // Editar nombre con PATCH.
  async function manejarEditarNombre(equipo: Equipo) {
    const token = sesion?.token;
    if (!token) return;

    const nuevoNombre = window.prompt(
      "Nuevo nombre del equipo:",
      equipo.nombre
    );

    if (nuevoNombre === null || !nuevoNombre.trim()) return;

    await ejecutarOperacion(() =>
      actualizarEquipo(token, equipo.id, {
        nombre: nuevoNombre.trim(),
      })
    );
  }

  // Editar integrantes con PATCH.
  async function manejarEditarIntegrantes(equipo: Equipo) {
    const token = sesion?.token;
    if (!token) return;

    const valor = window.prompt(
      "IDs de los integrantes separados por comas:",
      equipo.integrantes.join(", ")
    );

    if (valor === null) return;

    const ids = interpretarIntegrantes(valor);

    if (ids.length === 0) {
      setError("Debes ingresar al menos un integrante válido.");
      return;
    }

    await ejecutarOperacion(() =>
      actualizarEquipo(token, equipo.id, {
        integrantes: ids,
      })
    );
  }

  // Reemplazar equipo con PUT.
  async function manejarReemplazarEquipo(equipo: Equipo) {
    const token = sesion?.token;
    if (!token) return;

    const nuevoNombre = window.prompt(
      "Nombre del equipo:",
      equipo.nombre
    );

    if (nuevoNombre === null || !nuevoNombre.trim()) return;

    const valor = window.prompt(
      "IDs de los integrantes separados por comas:",
      equipo.integrantes.join(", ")
    );

    if (valor === null) return;

    const ids = interpretarIntegrantes(valor);

    if (ids.length === 0) {
      setError("Debes ingresar integrantes válidos.");
      return;
    }

    await ejecutarOperacion(() =>
      reemplazarEquipo(token, equipo.id, {
        nombre: nuevoNombre.trim(),
        integrantes: ids,
      })
    );
  }

  // Eliminar equipo.
  async function manejarEliminarEquipo(equipo: Equipo) {
    const token = sesion?.token;
    if (!token) return;

    const confirmar = window.confirm(
      `¿Seguro que deseas eliminar el equipo "${equipo.nombre}"?`
    );

    if (!confirmar) return;

    await ejecutarOperacion(() =>
      eliminarEquipo(token, equipo.id)
    );
  }

  // Crear asignación.
  async function manejarCrearAsignacion(
    evento: FormEvent<HTMLFormElement>
  ) {
    evento.preventDefault();

    const token = sesion?.token;
    if (!token) return;

    const datos: EntradaAsignacion = {
      equipoId: Number(equipoAsignacion),
      misionId: Number(misionAsignacion),
    };

    if (
      !Number.isInteger(datos.equipoId) ||
      !Number.isInteger(datos.misionId) ||
      datos.equipoId <= 0 ||
      datos.misionId <= 0
    ) {
      setError("Ingresa un equipo y una misión válidos.");
      return;
    }

    await ejecutarOperacion(() => crearAsignacion(token, datos));

    setEquipoAsignacion("");
    setMisionAsignacion("");
  }

  // Consultar asignación por ID.
  async function manejarConsultarAsignacion(id: number) {
    const token = sesion?.token;
    if (!token) return;

    await ejecutarOperacion(() => obtenerAsignacion(token, id));
  }

  // Editar asignación con PATCH.
  async function manejarEditarAsignacion(asignacion: Asignacion) {
    const token = sesion?.token;
    if (!token) return;

    const valorEquipo = window.prompt(
      "ID del equipo:",
      String(asignacion.equipoId)
    );

    if (valorEquipo === null) return;

    const valorMision = window.prompt(
      "ID de la misión:",
      String(asignacion.misionId)
    );

    if (valorMision === null) return;

    const equipoId = Number(valorEquipo);
    const misionId = Number(valorMision);

    if (
      !Number.isInteger(equipoId) ||
      !Number.isInteger(misionId) ||
      equipoId <= 0 ||
      misionId <= 0
    ) {
      setError("Los IDs deben ser números enteros positivos.");
      return;
    }

    await ejecutarOperacion(() =>
      actualizarAsignacion(token, asignacion.id, {
        equipoId,
        misionId,
      })
    );
  }

  // Reemplazar asignación con PUT.
  async function manejarReemplazarAsignacion(
    asignacion: Asignacion
  ) {
    const token = sesion?.token;
    if (!token) return;

    const valorEquipo = window.prompt(
      "ID del equipo:",
      String(asignacion.equipoId)
    );

    if (valorEquipo === null) return;

    const valorMision = window.prompt(
      "ID de la misión:",
      String(asignacion.misionId)
    );

    if (valorMision === null) return;

    const equipoId = Number(valorEquipo);
    const misionId = Number(valorMision);

    if (
      !Number.isInteger(equipoId) ||
      !Number.isInteger(misionId) ||
      equipoId <= 0 ||
      misionId <= 0
    ) {
      setError("Los IDs deben ser números enteros positivos.");
      return;
    }

    await ejecutarOperacion(() =>
      reemplazarAsignacion(token, asignacion.id, {
        equipoId,
        misionId,
      })
    );
  }

  // Eliminar asignación.
  async function manejarEliminarAsignacion(
    asignacion: Asignacion
  ) {
    const token = sesion?.token;
    if (!token) return;

    const confirmar = window.confirm(
      `¿Eliminar la asignación ${asignacion.id}?`
    );

    if (!confirmar) return;

    await ejecutarOperacion(() =>
      eliminarAsignacion(token, asignacion.id)
    );
  }

  // Vista sin sesión.
  if (!sesion) {
    return (
      <main className="pagina">
        <p className="kicker">Operaciones guardadas</p>
        <h1>Mis equipos</h1>

        <p>Debes iniciar sesión para consultar tus equipos.</p>

        <Link href="/ingresar">Iniciar sesión</Link>
      </main>
    );
  }

  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Mis equipos</h1>

      <button
        type="button"
        onClick={() => void consultarDatos()}
        disabled={cargando || procesando}
      >
        {cargando ? "Consultando..." : "Actualizar listas"}
      </button>

      {error && <p role="alert">{error}</p>}
      {mensaje && <p role="status">{mensaje}</p>}

      {detalle !== null && (
        <section>
          <h2>Resultado de la operación</h2>
          <pre>{JSON.stringify(detalle, null, 2)}</pre>
        </section>
      )}

      <section>
        <h2>Crear equipo</h2>

        <form onSubmit={manejarCrearEquipo}>
          <label htmlFor="nombre-equipo">Nombre del equipo</label>
          <input
            id="nombre-equipo"
            value={nombre}
            onChange={(evento) => setNombre(evento.target.value)}
            placeholder="Ej. Guardianes"
            required
          />

          <label htmlFor="integrantes-equipo">
            IDs de héroes separados por comas
          </label>
          <input
            id="integrantes-equipo"
            value={integrantes}
            onChange={(evento) => setIntegrantes(evento.target.value)}
            placeholder="1, 2, 3"
            required
          />

          <button type="submit" disabled={procesando}>
            Crear equipo
          </button>
        </form>
      </section>

      <section>
        <h2>Equipos ({equipos.length})</h2>

        {cargando && <p>Cargando equipos...</p>}

        {!cargando && equipos.length === 0 && (
          <p>No tienes equipos registrados.</p>
        )}

        {equipos.map((equipo) => (
          <article key={equipo.id}>
            <h3>{equipo.nombre}</h3>
            <p>ID: {equipo.id}</p>
            <p>Integrantes: {equipo.integrantes.join(", ")}</p>
            <p>Coste: {equipo.coste}</p>
            <p>Potencia: {equipo.potencia}</p>
            <p>Roles: {equipo.roles.join(", ")}</p>

            <button
              type="button"
              disabled={procesando}
              onClick={() => void manejarConsultarEquipo(equipo.id)}
            >
              Consultar
            </button>

            <button
              type="button"
              disabled={procesando}
              onClick={() => void manejarEditarNombre(equipo)}
            >
              Editar nombre (PATCH)
            </button>

            <button
              type="button"
              disabled={procesando}
              onClick={() => void manejarEditarIntegrantes(equipo)}
            >
              Editar integrantes (PATCH)
            </button>

            <button
              type="button"
              disabled={procesando}
              onClick={() => void manejarReemplazarEquipo(equipo)}
            >
              Reemplazar (PUT)
            </button>

            <button
              type="button"
              disabled={procesando}
              onClick={() => void manejarEliminarEquipo(equipo)}
            >
              Eliminar equipo
            </button>
          </article>
        ))}
      </section>

      <section>
        <h2>Crear asignación</h2>

        <form onSubmit={manejarCrearAsignacion}>
          <label htmlFor="equipo-asignacion">Equipo</label>

          <select
            id="equipo-asignacion"
            value={equipoAsignacion}
            onChange={(evento) =>
              setEquipoAsignacion(evento.target.value)
            }
            required
          >
            <option value="">Selecciona un equipo</option>

            {equipos.map((equipo) => (
              <option key={equipo.id} value={equipo.id}>
                {equipo.nombre} (ID: {equipo.id})
              </option>
            ))}
          </select>

          <label htmlFor="mision-asignacion">ID de misión</label>
          <input
            id="mision-asignacion"
            type="number"
            min="1"
            value={misionAsignacion}
            onChange={(evento) =>
              setMisionAsignacion(evento.target.value)
            }
            required
          />

          <button
            type="submit"
            disabled={procesando || equipos.length === 0}
          >
            Crear asignación
          </button>
        </form>
      </section>

      <section>
        <h2>Asignaciones ({asignaciones.length})</h2>

        {asignaciones.length === 0 && (
          <p>No tienes asignaciones registradas.</p>
        )}

        {asignaciones.map((asignacion) => (
          <article key={asignacion.id}>
            <h3>Asignación #{asignacion.id}</h3>
            <p>Equipo: {asignacion.equipoId}</p>
            <p>Misión: {asignacion.misionId}</p>

            <button
              type="button"
              disabled={procesando}
              onClick={() =>
                void manejarConsultarAsignacion(asignacion.id)
              }
            >
              Consultar
            </button>

            <button
              type="button"
              disabled={procesando}
              onClick={() =>
                void manejarEditarAsignacion(asignacion)
              }
            >
              Editar (PATCH)
            </button>

            <button
              type="button"
              disabled={procesando}
              onClick={() =>
                void manejarReemplazarAsignacion(asignacion)
              }
            >
              Reemplazar (PUT)
            </button>

            <button
              type="button"
              disabled={procesando}
              onClick={() =>
                void manejarEliminarAsignacion(asignacion)
              }
            >
              Eliminar asignación
            </button>
          </article>
        ))}
      </section>
    </main>
  );
}
