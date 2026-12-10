"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";
import { cerrarSesion } from "../lib/autenticacion";
import styles from "./Cabecera.module.css";

const enlaces = [
  { href: "/", texto: "Campaña" },
  { href: "/catalogo", texto: "Catálogo" },
  { href: "/equipos", texto: "Mis equipos" },
];

export function Cabecera() {
  const ruta = usePathname();
  const router = useRouter();
  const { sesion, limpiarSesion } = useSesion();
  const { ids } = useEquipo();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const actual = (href: string) => ruta === href ? "page" : undefined;

  async function manejarSalida() {
    if (!sesion || cargando) return;
    setCargando(true); setError("");
    try {
      await cerrarSesion(sesion.token);
      limpiarSesion();
      router.replace("/ingresar");
      router.refresh();
    } catch (fallo) {
      const status = (fallo as Error & { status?: number }).status;
      if (status === 401) { limpiarSesion(); router.replace("/ingresar"); return; }
      setError(fallo instanceof Error ? fallo.message : "No fue posible cerrar la sesión.");
    } finally { setCargando(false); }
  }

  return (
    <header className={styles.cabecera}>
      <div className={styles.interior}>
        <Link href="/" className={styles.marca} aria-label="NEXO Operations Network">
          <span className={styles.nombreMarca}>NEXO</span>
          <span className={styles.submarca}>OPERATIONS NETWORK</span>
        </Link>
        <nav className={styles.navegacion} aria-label="Principal">
          {enlaces.map((enlace) => <Link key={enlace.href} href={enlace.href} className={styles.enlace} aria-current={actual(enlace.href)}>
            {enlace.texto}{enlace.href === "/equipos" && <span className={styles.contador} aria-label={`${ids.length} héroes`}>{ids.length}</span>}
          </Link>)}
          {sesion?.usuario.rol === "coordinador" && <Link href="/coordinacion" className={styles.enlace} aria-current={actual("/coordinacion")}>Coordinación</Link>}
          <Link href="https://frontend-ucaldas-yanethm.fly.dev/modulo-6/reto-nexo" className={`${styles.enlace} ${styles.enlaceReto}`} target="_blank" rel="noreferrer">El reto <span aria-hidden="true">↗</span></Link>
        </nav>
        {sesion ? <div className={styles.sesion}><span className={styles.usuario}>{sesion.usuario.usuario}</span><span className={styles.rol}>{sesion.usuario.rol === "coordinador" ? "Coordinador" : "Operador"}</span><button type="button" className="boton-primario" onClick={manejarSalida} disabled={cargando}>{cargando ? "Saliendo…" : "Salir"}</button></div> : <div className={styles.sesion}><Link href="/ingresar" className={`boton-primario ${styles.botonAcceso}`}>Ingresar</Link></div>}
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
    </header>
  );
}
