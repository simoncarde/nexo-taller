"use client";

import { useState } from "react";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { crearEquipo } from "../lib/servicios";

import styles from "./PanelEquipo.module.css";

type ErrorHTTP = Error & {
  status?: number;
};

export function PanelEquipo({ misionId }: { misionId: number }) {
  const { ids } = useEquipo();
  const { sesion } = useSesion();

  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [equipoGuardado, setEquipoGuardado] = useState<unknown>(null);

  async function guardarEquipo() {
    if (!sesion?.token) {
      setMensaje("Debes iniciar sesión para guardar el equipo.");
      return;
    }

    if (ids.length < 2 || ids.length > 4) {
      setMensaje("El equipo debe tener entre 2 y 4 héroes.");
      return;
    }

    setCargando(true);
    setMensaje("");

    try {
      const resultado = await crearEquipo(sesion.token, {
        nombre: "Mi equipo",
        integrantes: ids,
      });

      setEquipoGuardado(resultado);
      setMensaje("Equipo creado correctamente.");
    } catch (error) {
      const fallo = error as ErrorHTTP;

      setMensaje(
        fallo.status
          ? `Error ${fallo.status}: ${fallo.message}`
          : `Error de conexión: ${fallo.message}`
      );
    } finally {
      setCargando(false);
    }
  }

  return (
    <aside className={styles.panel} aria-label="Tu equipo">
      <p className={styles.resumen}>
        Misión {misionId} · {ids.length} de 4 héroes
      </p>

      <h2 className={styles.titulo}>Tu escuadrón</h2>

      <p className={styles.detalle}>
        Integrantes: {ids.join(", ") || "Ninguno"}
      </p>

      <button
        type="button"
        className="boton-primario"
        onClick={guardarEquipo}
        disabled={cargando || ids.length < 2 || ids.length > 4}
      >
        {cargando ? "Guardando..." : "Guardar equipo"}
      </button>

      {mensaje && (
        <p className={styles.mensaje} role="status">
          {mensaje}
        </p>
      )}

      {equipoGuardado !== null && (
        <pre className={styles.resultado}>
          {JSON.stringify(equipoGuardado, null, 2)}
        </pre>
      )}
    </aside>
  );
}
