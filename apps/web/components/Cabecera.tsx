"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useSesion } from "../context/sesion";
import { cerrarSesion } from "../lib/autenticacion";

const enlaces = [
    { href: "/", texto: "Campaña" },
    { href: "/catalogo", texto: "Catálogo" },
    { href: "/equipos", texto: "Mis equipos" },
];

export function Cabecera() {
    const ruta = usePathname();
    const router = useRouter();
    const { sesion, limpiarSesion } = useSesion();

    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");

    const actual = (href: string) =>
        ruta === href ? "page" : undefined;

    async function manejarSalida() {
        if (!sesion || cargando) return;

        setCargando(true);
        setError("");

        try {
            await cerrarSesion(sesion.token);
            limpiarSesion();
            router.replace("/ingresar");
        } catch (error) {
            const status = (
                error as Error & { status?: number }
            ).status;

            if (status === 401) {
                limpiarSesion();
                router.replace("/ingresar");
                return;
            }

            setError(
                error instanceof Error
                    ? error.message
                    : "No fue posible cerrar la sesión."
            );
        } finally {
            setCargando(false);
        }
    }

    return (
        <header className="cabecera-app">
            <Link href="/" className="marca">
                NEXO
            </Link>

            <nav aria-label="Principal">
                {enlaces.map((enlace) => (
                    <Link
                        key={enlace.href}
                        href={enlace.href}
                        aria-current={actual(enlace.href)}
                    >
                        {enlace.texto}
                    </Link>
                ))}

                {sesion?.usuario.rol === "coordinador" && (
                    <Link
                        href="/coordinacion"
                        aria-current={actual("/coordinacion")}
                    >
                        Coordinación
                    </Link>
                )}
            </nav>

            {sesion ? (
                <div className="sesion-app">
                    <span>{sesion.usuario.usuario}</span>

                    <button
                        type="button"
                        className="boton-primario"
                        onClick={manejarSalida}
                        disabled={cargando}
                    >
                        {cargando ? "Saliendo..." : "Salir"}
                    </button>

                    {error && (
                        <p role="alert">{error}</p>
                    )}
                </div>
            ) : (
                <Link href="/ingresar" className="boton-primario">
                    Ingresar
                </Link>
            )}
        </header>
    );
}
