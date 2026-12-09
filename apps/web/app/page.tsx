"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSesion } from "@/context/sesion";
import {
    iniciarSesion,
    registrarUsuario,
    type Credenciales,
} from "@/lib/autenticacion";

export default function IngresarPage() {
    const router = useRouter();
    const { guardarSesion } = useSesion();

    const [modo, setModo] = useState<"ingresar" | "registro">("ingresar");
    const [usuario, setUsuario] = useState("");
    const [clave, setClave] = useState("");
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");

    async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setError("");

        const datos: Credenciales = {
            usuario: usuario.trim(),
            clave,
        };

        if (!datos.usuario || !datos.clave) {
            setError("Debes completar el usuario y la contraseña.");
            return;
        }

        setCargando(true);

        try {
            const nuevaSesion =
                modo === "ingresar"
                    ? await iniciarSesion(datos)
                    : await registrarUsuario(datos);

            guardarSesion(nuevaSesion);
            router.push("/equipos");
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "No fue posible completar la solicitud."
            );
        } finally {
            setCargando(false);
        }
    }

    return (
        <main className="pagina">
            <p className="kicker">NEXO · Central de héroes</p>

            <h1>
                {modo === "ingresar" ? "Iniciar sesión" : "Crear cuenta"}
            </h1>

            <p>
                {modo === "ingresar"
                    ? "Ingresa tus credenciales para consultar tus equipos."
                    : "Regístrate para crear tu cuenta de operador."}
            </p>

            <form onSubmit={manejarEnvio}>
                <label htmlFor="usuario">Usuario</label>
                <input
                    id="usuario"
                    value={usuario}
                    onChange={(evento) => setUsuario(evento.target.value)}
                    autoComplete="username"
                    required
                />

                <label htmlFor="clave">Contraseña</label>
                <input
                    id="clave"
                    type="password"
                    value={clave}
                    onChange={(evento) => setClave(evento.target.value)}
                    autoComplete={
                        modo === "ingresar"
                            ? "current-password"
                            : "new-password"
                    }
                    required
                />

                {error && <p role="alert">{error}</p>}

                <button type="submit" disabled={cargando}>
                    {cargando
                        ? "Procesando..."
                        : modo === "ingresar"
                            ? "Ingresar"
                            : "Registrarme"}
                </button>
            </form>

            <button
                type="button"
                onClick={() => {
                    setModo(
                        modo === "ingresar" ? "registro" : "ingresar"
                    );
                    setError("");
                }}
                disabled={cargando}
            >
                {modo === "ingresar"
                    ? "¿No tienes cuenta? Regístrate"
                    : "¿Ya tienes cuenta? Inicia sesión"}
            </button>

            <p>
                <Link href="/">Volver al inicio</Link>
            </p>
        </main>
    );
}
