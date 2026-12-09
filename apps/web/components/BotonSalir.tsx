
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSesion } from "@/context/sesion";
import { cerrarSesion } from "@/lib/autenticacion";

export function BotonSalir() {
    const router = useRouter();
    const { sesion, limpiarSesion } = useSesion();
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");

    async function manejarSalida() {
        if (cargando) return;

        setError("");
        setCargando(true);

        // Si no hay sesión, regresar al ingreso.
        if (!sesion) {
            router.replace("/ingresar");
            return;
        }

        try {
            await cerrarSesion(sesion.token);

            // Solo limpiar la sesión cuando el servidor confirme el logout.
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

    if (!sesion) return null;

    return (
        <div>
            <button
                type="button"
                onClick={manejarSalida}
                disabled={cargando}
            >
                {cargando ? "Saliendo..." : "Salir"}
            </button>

            {error && <p role="alert">{error}</p>}
        </div>
    );
}
