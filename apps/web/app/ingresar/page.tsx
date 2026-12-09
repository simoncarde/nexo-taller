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
    const [errorUsuario, setErrorUsuario] = useState("");
    const [errorClave, setErrorClave] = useState("");
    const [errorGeneral, setErrorGeneral] = useState("");
    const [cargando, setCargando] = useState(false);

    async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        setErrorUsuario("");
        setErrorClave("");
        setErrorGeneral("");

        let valido = true;

        if (!usuario.trim()) {
            setErrorUsuario("Ingresa tu usuario.");
            valido = false;
        }

        if (!clave.trim()) {
            setErrorClave("Ingresa tu contraseña.");
            valido = false;
        }

        if (!valido) return;

        setCargando(true);

        const datos: Credenciales = {
            usuario: usuario.trim(),
            clave,
        };

        try {
            const nuevaSesion =
                modo === "ingresar"
                    ? await iniciarSesion(datos)
                    : await registrarUsuario(datos);

            guardarSesion(nuevaSesion);
            router.push("/");
        } catch (error) {
            setErrorGeneral(
                error instanceof Error
                    ? error.message
                    : "No fue posible completar la solicitud."
            );
        } finally {
            setCargando(false);
        }
    }

    function cambiarModo() {
        setModo(modo === "ingresar" ? "registro" : "ingresar");
        setErrorGeneral("");
        setErrorUsuario("");
        setErrorClave("");
    }

    return (
        <main className="pagina pagina-ingresar">
            <header className="encabezado-ingresar">
                <p className="kicker">NEXO · Central de héroes</p>
                <h1>
                    {modo === "ingresar" ? "Ingresar" : "Crear cuenta"}
                </h1>
                <p className="descripcion-ingresar">
                    {modo === "ingresar"
                        ? "Accede a tu cuenta para administrar tus equipos y misiones."
                        : "Regístrate para comenzar a formar tu escuadrón."}
                </p>
            </header>

            <section className="panel panel-ingresar">
                <div className="titulo-panel-ingresar">
                    <h2>
                        {modo === "ingresar"
                            ? "Bienvenido de nuevo"
                            : "Registro de operador"}
                    </h2>
                    <p>
                        {modo === "ingresar"
                            ? "Introduce tus credenciales para continuar."
                            : "Completa los datos para crear tu cuenta."}
                    </p>
                </div>

                <form
                    className="formulario-ingresar"
                    onSubmit={manejarEnvio}
                    noValidate
                >
                    <div className="campo-ingresar">
                        <label htmlFor="usuario">Usuario</label>
                        <input
                            id="usuario"
                            name="usuario"
                            type="text"
                            placeholder="Tu nombre de usuario"
                            value={usuario}
                            onChange={(evento) => {
                                setUsuario(evento.target.value);
                                setErrorUsuario("");
                            }}
                            autoComplete="username"
                            aria-invalid={Boolean(errorUsuario)}
                            aria-describedby={
                                errorUsuario ? "error-usuario" : undefined
                            }
                        />
                        {errorUsuario && (
                            <p
                                id="error-usuario"
                                className="error-campo-ingresar"
                                role="alert"
                            >
                                {errorUsuario}
                            </p>
                        )}
                    </div>

                    <div className="campo-ingresar">
                        <label htmlFor="clave">Contraseña</label>
                        <input
                            id="clave"
                            name="clave"
                            type="password"
                            placeholder="Tu contraseña"
                            value={clave}
                            onChange={(evento) => {
                                setClave(evento.target.value);
                                setErrorClave("");
                            }}
                            autoComplete={
                                modo === "ingresar"
                                    ? "current-password"
                                    : "new-password"
                            }
                            aria-invalid={Boolean(errorClave)}
                            aria-describedby={
                                errorClave ? "error-clave" : undefined
                            }
                        />
                        {errorClave && (
                            <p
                                id="error-clave"
                                className="error-campo-ingresar"
                                role="alert"
                            >
                                {errorClave}
                            </p>
                        )}
                    </div>

                    {errorGeneral && (
                        <p className="error-general-ingresar" role="alert">
                            {errorGeneral}
                        </p>
                    )}

                    <button
                        className="boton-ingresar"
                        type="submit"
                        disabled={cargando}
                    >
                        {cargando
                            ? modo === "ingresar"
                                ? "Ingresando..."
                                : "Registrando..."
                            : modo === "ingresar"
                                ? "Ingresar"
                                : "Crear cuenta"}
                    </button>
                </form>

                <div className="alternativa-ingresar">
                    <span>
                        {modo === "ingresar"
                            ? "¿Todavía no tienes cuenta?"
                            : "¿Ya tienes una cuenta?"}
                    </span>

                    <button
                        className="boton-alternativo"
                        type="button"
                        onClick={cambiarModo}
                        disabled={cargando}
                    >
                        {modo === "ingresar"
                            ? "Regístrate"
                            : "Inicia sesión"}
                    </button>
                </div>
            </section>

            <Link className="enlace-volver-ingresar" href="/">
                ← Volver a campaña
            </Link>
        </main>
    );
}
