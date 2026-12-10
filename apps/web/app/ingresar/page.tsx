
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSesion } from "@/context/sesion";
import {
    iniciarSesion,
    registrarUsuario,
    obtenerUsuarioActual,
    type Credenciales,
} from "@/lib/autenticacion";
import styles from "./page.module.css";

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

            const usuarioActual = await obtenerUsuarioActual(nuevaSesion.token);
            guardarSesion({ ...nuevaSesion, usuario: usuarioActual });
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
        <main className={styles.pagina}>
            <div className={styles.fondoDecorativo} aria-hidden="true">
                <span className={styles.orbeUno} />
                <span className={styles.orbeDos} />
                <span className={styles.rejilla} />
            </div>

            <div className={styles.contenedor}>
                <section className={styles.panelVisual}>
                    <Link href="/" className={styles.marca}>
                        <span className={styles.marcaIcono}>N</span>
                        <span className={styles.marcaTexto}>
                            <strong>NEXO</strong>
                            <small>OPERATIONS NETWORK</small>
                        </span>
                    </Link>

                    <div className={styles.visualContenido}>
                        <p className={styles.etiqueta}>
                            <span className={styles.punto} />
                            CENTRAL DE OPERACIONES
                        </p>

                        <h1>
                            El futuro
                            <br />
                            necesita
                            <br />
                            <span>héroes.</span>
                        </h1>

                        <p className={styles.textoVisual}>
                            Cada decisión cuenta. Cada habilidad importa.
                            La ciudad necesita un equipo dispuesto a marcar
                            la diferencia.
                        </p>

                        <div className={styles.mensajeVisual}>
                            <span className={styles.comillas}>“</span>
                            <p>
                                No se trata de tener todos los poderes.
                                Se trata de saber trabajar juntos.
                            </p>
                        </div>
                    </div>

                    <div className={styles.pieVisual}>
                        <span>CIUDAD NEXO / SECTOR 07</span>
                        <span>EST. 2026</span>
                    </div>
                </section>

                <section className={styles.panelFormulario}>
                    <div className={styles.formularioContenido}>
                        <div className={styles.encabezado}>
                            <p className={styles.kicker}>
                                NEXO / ACCESO DE OPERADOR
                            </p>

                            <h2>
                                {modo === "ingresar"
                                    ? "Qué bueno tenerte de vuelta."
                                    : "Tu historia comienza aquí."}
                            </h2>

                            <p className={styles.descripcion}>
                                {modo === "ingresar"
                                    ? "Ingresa tus credenciales para acceder a tu centro de operaciones."
                                    : "Crea tu cuenta y prepárate para formar tu propio escuadrón."}
                            </p>
                        </div>

                        <div className={styles.indicadorModo}>
                            <span
                                className={
                                    modo === "ingresar"
                                        ? styles.modoActivo
                                        : ""
                                }
                            >
                                01. INGRESAR
                            </span>
                            <span className={styles.separadorModo}>/</span>
                            <span
                                className={
                                    modo === "registro"
                                        ? styles.modoActivo
                                        : ""
                                }
                            >
                                02. REGISTRARSE
                            </span>
                        </div>

                        <form
                            className={styles.formulario}
                            onSubmit={manejarEnvio}
                            noValidate
                        >
                            <div className={styles.campo}>
                                <label htmlFor="usuario">
                                    Nombre de usuario
                                </label>

                                <div className={styles.inputContenedor}>
                                    <span aria-hidden="true">◎</span>
                                    <input
                                        id="usuario"
                                        name="usuario"
                                        type="text"
                                        placeholder="Ej. operador07"
                                        value={usuario}
                                        onChange={(evento) => {
                                            setUsuario(evento.target.value);
                                            setErrorUsuario("");
                                        }}
                                        autoComplete="username"
                                        aria-invalid={Boolean(errorUsuario)}
                                        aria-describedby={
                                            errorUsuario
                                                ? "error-usuario"
                                                : undefined
                                        }
                                    />
                                </div>

                                {errorUsuario && (
                                    <p
                                        id="error-usuario"
                                        className={styles.errorCampo}
                                        role="alert"
                                    >
                                        {errorUsuario}
                                    </p>
                                )}
                            </div>

                            <div className={styles.campo}>
                                <label htmlFor="clave">
                                    Contraseña
                                </label>

                                <div className={styles.inputContenedor}>
                                    <span aria-hidden="true">◇</span>
                                    <input
                                        id="clave"
                                        name="clave"
                                        type="password"
                                        placeholder="Ingresa tu contraseña"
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
                                            errorClave
                                                ? "error-clave"
                                                : undefined
                                        }
                                    />
                                </div>

                                {errorClave && (
                                    <p
                                        id="error-clave"
                                        className={styles.errorCampo}
                                        role="alert"
                                    >
                                        {errorClave}
                                    </p>
                                )}
                            </div>

                            {errorGeneral && (
                                <div
                                    className={styles.errorGeneral}
                                    role="alert"
                                >
                                    <span aria-hidden="true">!</span>
                                    {errorGeneral}
                                </div>
                            )}

                            <button
                                className={styles.botonEnviar}
                                type="submit"
                                disabled={cargando}
                            >
                                <span>
                                    {cargando
                                        ? modo === "ingresar"
                                            ? "Ingresando..."
                                            : "Creando cuenta..."
                                        : modo === "ingresar"
                                            ? "Acceder a NEXO"
                                            : "Crear mi cuenta"}
                                </span>
                                <span aria-hidden="true">↗</span>
                            </button>
                        </form>

                        <div className={styles.alternativa}>
                            <span>
                                {modo === "ingresar"
                                    ? "¿Todavía no tienes una cuenta?"
                                    : "¿Ya tienes una cuenta?"}
                            </span>

                            <button
                                type="button"
                                onClick={cambiarModo}
                                disabled={cargando}
                            >
                                {modo === "ingresar"
                                    ? "Regístrate"
                                    : "Inicia sesión"}
                            </button>
                        </div>

                        <Link href="/" className={styles.volver}>
                            <span aria-hidden="true">←</span>
                            Volver a la campaña
                        </Link>
                    </div>

                    <div className={styles.pieFormulario}>
                        <span>CONEXIÓN SEGURA</span>
                        <span>NEXO © 2026</span>
                    </div>
                </section>
            </div>
        </main>
    );
}
