
"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSesion } from "@/context/sesion";
import {
    useForm,
    useFieldArray,
    type SubmitHandler,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { equipoSchema } from "@/lib/formulario";
import { API } from "@/lib/operaciones";
import { IMAGEN_MISION_NEXO } from "@/lib/imagenes";

import {
    listarEquipos,
    obtenerEquipo,
    crearEquipo,
    reemplazarEquipo,
    actualizarEquipo,
    eliminarEquipo,
} from "@/lib/equipos";

import {
    listarAsignaciones,
    obtenerAsignacion,
    reemplazarAsignacion,
    actualizarAsignacion,
    eliminarAsignacion,
} from "@/lib/asignaciones";

import {
    consultarMision,
    asignarEquipo,
    type MisionGraphQL,
} from "@/lib/consultas";

import type {
    Equipo,
    EntradaEquipo,
    Asignacion,
} from "@/lib/tipos-api";

import styles from "./page.module.css";

type HeroeCatalogo = {
    id: number;
    nombre: string;
    rol: string;
    coste: number;
    fuerza: number;
    inteligencia: number;
    velocidad: number;
};

type MisionCatalogo = {
    id: number;
    nombre: string;
    presupuesto: number;
    objetivo: number;
    rolesRequeridos: string[];
};

const catalogoSchema = z.object({
    heroes: z.array(
        z.object({
            id: z.number(),
            nombre: z.string(),
            rol: z.string(),
            coste: z.number(),
            fuerza: z.number(),
            inteligencia: z.number(),
            velocidad: z.number(),
        })
    ),
    misiones: z.array(
        z.object({
            id: z.number(),
            nombre: z.string(),
            presupuesto: z.number(),
            objetivo: z.number(),
            rolesRequeridos: z.array(z.string()),
        })
    ),
});

function iniciales(nombre: string) {
    return nombre
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((parte) => parte.charAt(0).toUpperCase())
        .join("");
}

function formatoNumero(numero: number) {
    return new Intl.NumberFormat("es-CO").format(numero);
}

export default function MisEquipos() {
    const { sesion } = useSesion();
    const token = sesion?.token ?? "";

    const [equipos, setEquipos] = useState<Equipo[]>([]);
    const [asignaciones, setAsignaciones] = useState<Asignacion[]>([]);
    const [heroes, setHeroes] = useState<HeroeCatalogo[]>([]);
    const [misiones, setMisiones] = useState<MisionCatalogo[]>([]);

    const [cargando, setCargando] = useState(true);
    const [cargandoCatalogo, setCargandoCatalogo] = useState(true);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [detalle, setDetalle] = useState<unknown>(null);
    const [procesando, setProcesando] = useState(false);

    const [equipoAsignacion, setEquipoAsignacion] = useState("");
    const [misionAsignacion, setMisionAsignacion] = useState("");
    const [misionGraphQL, setMisionGraphQL] =
        useState<MisionGraphQL | null>(null);
    const [consultandoMision, setConsultandoMision] = useState(false);

    const formularioEquipoSchema = useMemo(
        () =>
            z.object({
                nombre: z.string(),
                misionId: z.coerce
                    .number()
                    .int()
                    .positive("Selecciona una misión."),
                integrantesCampos: z.array(
                    z.object({
                        heroId: z.coerce
                            .number()
                            .int()
                            .positive("Selecciona un héroe."),
                    })
                ),
            }).superRefine((valores, contexto) => {
                const integrantes = valores.integrantesCampos.map(
                    (campo) => campo.heroId
                );

                const validacionEquipo = equipoSchema.safeParse({
                    nombre: valores.nombre,
                    integrantes,
                });

                if (!validacionEquipo.success) {
                    for (const problema of validacionEquipo.error.issues) {
                        contexto.addIssue({
                            code: "custom",
                            message: problema.message,
                            path:
                                problema.path[0] === "integrantes"
                                    ? ["integrantesCampos"]
                                    : ["nombre"],
                        });
                    }
                }

                const mision = misiones.find(
                    (item) => item.id === valores.misionId
                );

                if (!mision) return;

                const heroesElegidos = integrantes.map((id) =>
                    heroes.find((heroe) => heroe.id === id)
                );

                if (heroesElegidos.some((heroe) => !heroe)) {
                    contexto.addIssue({
                        code: "custom",
                        message: "Selecciona héroes válidos del catálogo.",
                        path: ["integrantesCampos"],
                    });
                    return;
                }

                const seleccion = heroesElegidos as HeroeCatalogo[];

                const costeTotal = seleccion.reduce(
                    (total, heroe) => total + heroe.coste,
                    0
                );

                if (costeTotal > mision.presupuesto) {
                    contexto.addIssue({
                        code: "custom",
                        message: `El coste (${costeTotal}) supera el presupuesto de ${mision.presupuesto}.`,
                        path: ["integrantesCampos"],
                    });
                }

                const rolesEquipo = new Set(
                    seleccion.map((heroe) => heroe.rol)
                );

                const rolesFaltantes = mision.rolesRequeridos.filter(
                    (rol) => !rolesEquipo.has(rol)
                );

                if (rolesFaltantes.length > 0) {
                    contexto.addIssue({
                        code: "custom",
                        message: `Faltan estos roles: ${rolesFaltantes.join(", ")}.`,
                        path: ["integrantesCampos"],
                    });
                }
            }).transform((valores) => ({
                nombre: valores.nombre.trim(),
                integrantes: valores.integrantesCampos.map(
                    (campo) => campo.heroId
                ),
                misionId: valores.misionId,
            })),
        [heroes, misiones]
    );

    type DatosFormulario = z.input<typeof formularioEquipoSchema>;
    type DatosValidados = z.output<typeof formularioEquipoSchema>;

    const formulario = useForm<
        DatosFormulario,
        unknown,
        DatosValidados
    >({
        resolver: zodResolver(formularioEquipoSchema),
        defaultValues: {
            nombre: "",
            misionId: 0,
            integrantesCampos: [
                { heroId: 0 },
                { heroId: 0 },
            ],
        },
        mode: "onSubmit",
    });

    const { fields, append, remove } = useFieldArray({
        control: formulario.control,
        name: "integrantesCampos",
    });

    const misionSeleccionada = misiones.find(
        (mision) =>
            mision.id === Number(formulario.watch("misionId"))
    );

    const idsSeleccionados = formulario
        .watch("integrantesCampos")
        .map((campo) => Number(campo.heroId));

    const heroesSeleccionados = idsSeleccionados
        .map((id) => heroes.find((heroe) => heroe.id === id))
        .filter((heroe): heroe is HeroeCatalogo => Boolean(heroe));

    const costeActual = heroesSeleccionados.reduce(
        (total, heroe) => total + heroe.coste,
        0
    );

    const potenciaActual = heroesSeleccionados.reduce(
        (total, heroe) =>
            total + heroe.fuerza + heroe.inteligencia + heroe.velocidad,
        0
    );

    const rolesActuales = new Set(
        heroesSeleccionados.map((heroe) => heroe.rol)
    );

    const rolesFaltantes = misionSeleccionada
        ? misionSeleccionada.rolesRequeridos.filter(
            (rol) => !rolesActuales.has(rol)
        )
        : [];

    const presupuestoRestante = misionSeleccionada
        ? misionSeleccionada.presupuesto - costeActual
        : 0;

    // Catálogo público: héroes y misiones.
    useEffect(() => {
        let cancelado = false;

        async function cargarCatalogo() {
            setCargandoCatalogo(true);

            try {
                const respuesta = await fetch(`${API}/catalogo`);

                if (!respuesta.ok) {
                    throw new Error("No fue posible cargar el catálogo.");
                }

                const datos: unknown = await respuesta.json();
                const resultado = catalogoSchema.safeParse(datos);

                if (!resultado.success) {
                    throw new Error(
                        "El catálogo recibido no tiene un formato válido."
                    );
                }

                if (!cancelado) {
                    setHeroes(resultado.data.heroes);
                    setMisiones(resultado.data.misiones);
                }
            } catch (error) {
                if (!cancelado) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Error al consultar el catálogo."
                    );
                }
            } finally {
                if (!cancelado) setCargandoCatalogo(false);
            }
        }

        void cargarCatalogo();

        return () => {
            cancelado = true;
        };
    }, []);

    // Consultar equipos y asignaciones.
    const consultarDatos = useCallback(async () => {
        if (!token) return;

        setCargando(true);
        setError("");

        try {
            const [listaEquipos, listaAsignaciones] = await Promise.all([
                listarEquipos(token),
                listarAsignaciones(token),
            ]);

            setEquipos(listaEquipos);
            setAsignaciones(listaAsignaciones);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "No fue posible consultar los datos."
            );
        } finally {
            setCargando(false);
        }
    }, [token]);

    useEffect(() => {
        if (!token) {
            setEquipos([]);
            setAsignaciones([]);
            setCargando(false);
            return;
        }

        let cancelado = false;

        async function cargarInicial() {
            setCargando(true);

            try {
                const [listaEquipos, listaAsignaciones] = await Promise.all([
                    listarEquipos(token),
                    listarAsignaciones(token),
                ]);

                if (cancelado) return;

                setEquipos(listaEquipos);
                setAsignaciones(listaAsignaciones);
                setError("");
            } catch (error) {
                if (cancelado) return;

                const errorHTTP = error as Error & { status?: number };

                setError(
                    errorHTTP.status === 401
                        ? "Tu sesión no es válida. Inicia sesión nuevamente."
                        : error instanceof Error
                            ? error.message
                            : "No fue posible consultar los datos."
                );
            } finally {
                if (!cancelado) setCargando(false);
            }
        }

        void cargarInicial();

        return () => {
            cancelado = true;
        };
    }, [token]);

    async function ejecutarOperacion(
        operacion: () => Promise<unknown>
    ) {
        setProcesando(true);
        setError("");
        setMensaje("");
        setDetalle(null);

        try {
            const resultado = await operacion();
            setDetalle(resultado);
            setMensaje("Operación completada correctamente.");
            await consultarDatos();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "No fue posible completar la operación."
            );
        } finally {
            setProcesando(false);
        }
    }

    const manejarCrearEquipo: SubmitHandler<DatosValidados> = async (
        datos
    ) => {
        if (!token) {
            setError("Debes iniciar sesión para crear un equipo.");
            return;
        }

        setError("");
        setMensaje("");
        setDetalle(null);

        const entrada: EntradaEquipo = {
            nombre: datos.nombre,
            integrantes: datos.integrantes,
        };

        const validacion = equipoSchema.safeParse(entrada);

        if (!validacion.success) {
            setError(
                validacion.error.issues
                    .map((problema) => problema.message)
                    .join(" ")
            );
            return;
        }

        setProcesando(true);

        try {
            const resultado = await crearEquipo(token, validacion.data);

            setDetalle(resultado);
            setMensaje(
                `Equipo "${resultado.nombre}" creado correctamente.`
            );

            formulario.reset({
                nombre: "",
                misionId: 0,
                integrantesCampos: [
                    { heroId: 0 },
                    { heroId: 0 },
                ],
            });

            await consultarDatos();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "No fue posible crear el equipo."
            );
        } finally {
            setProcesando(false);
        }
    };

    async function manejarConsultarMision() {
        const misionId = Number(misionAsignacion);

        if (!Number.isInteger(misionId) || misionId <= 0) {
            setError("Ingresa un ID de misión válido.");
            return;
        }

        setError("");
        setMensaje("");
        setConsultandoMision(true);

        try {
            const resultado = await consultarMision(misionId);
            setMisionGraphQL(resultado);
        } catch (error) {
            setMisionGraphQL(null);
            setError(
                error instanceof Error
                    ? error.message
                    : "No fue posible consultar la misión."
            );
        } finally {
            setConsultandoMision(false);
        }
    }

    async function manejarCrearAsignacion(
        evento: FormEvent<HTMLFormElement>
    ) {
        evento.preventDefault();

        if (!token) {
            setError("Debes iniciar sesión para asignar un equipo.");
            return;
        }

        const equipoId = Number(equipoAsignacion);
        const misionId = Number(misionAsignacion);

        if (
            !Number.isInteger(equipoId) ||
            !Number.isInteger(misionId) ||
            equipoId <= 0 ||
            misionId <= 0
        ) {
            setError("Selecciona un equipo e ingresa una misión válida.");
            return;
        }

        setProcesando(true);
        setError("");
        setMensaje("");
        setDetalle(null);

        try {
            const resultado = await asignarEquipo(token, {
                equipoId,
                misionId,
            });

            setDetalle(resultado);
            setMensaje("Equipo asignado a la misión correctamente.");
            setEquipoAsignacion("");
            setMisionAsignacion("");
            setMisionGraphQL(null);

            await consultarDatos();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "No fue posible asignar el equipo."
            );
        } finally {
            setProcesando(false);
        }
    }

    async function consultarEquipo(id: number) {
        if (!token) return;
        await ejecutarOperacion(() => obtenerEquipo(token, id));
    }

    async function consultarAsignacion(id: number) {
        if (!token) return;
        await ejecutarOperacion(() => obtenerAsignacion(token, id));
    }

    async function editarNombre(equipo: Equipo) {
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

    async function editarIntegrantes(equipo: Equipo) {
        if (!token) return;

        const nuevosIntegrantes = window.prompt(
            "IDs de los integrantes separados por comas:",
            equipo.integrantes.join(", ")
        );

        if (nuevosIntegrantes === null) return;

        const ids = nuevosIntegrantes
            .split(",")
            .map((id) => Number(id.trim()));

        const validacion = equipoSchema.safeParse({
            nombre: equipo.nombre,
            integrantes: ids,
        });

        if (!validacion.success) {
            setError(
                validacion.error.issues
                    .map((problema) => problema.message)
                    .join(" ")
            );
            return;
        }

        await ejecutarOperacion(() =>
            actualizarEquipo(token, equipo.id, {
                integrantes: validacion.data.integrantes,
            })
        );
    }

    async function reemplazarDatosEquipo(equipo: Equipo) {
        if (!token) return;

        const nuevoNombre = window.prompt(
            "Nombre del equipo:",
            equipo.nombre
        );

        if (nuevoNombre === null) return;

        const nuevosIntegrantes = window.prompt(
            "IDs de los integrantes separados por comas:",
            equipo.integrantes.join(", ")
        );

        if (nuevosIntegrantes === null) return;

        const ids = nuevosIntegrantes
            .split(",")
            .map((id) => Number(id.trim()));

        const validacion = equipoSchema.safeParse({
            nombre: nuevoNombre,
            integrantes: ids,
        });

        if (!validacion.success) {
            setError(
                validacion.error.issues
                    .map((problema) => problema.message)
                    .join(" ")
            );
            return;
        }

        await ejecutarOperacion(() =>
            reemplazarEquipo(token, equipo.id, validacion.data)
        );
    }

    async function editarAsignacion(asignacion: Asignacion) {
        if (!token) return;

        const nuevoEquipo = window.prompt(
            "ID del equipo:",
            String(asignacion.equipoId)
        );

        if (nuevoEquipo === null) return;

        const nuevaMision = window.prompt(
            "ID de la misión:",
            String(asignacion.misionId)
        );

        if (nuevaMision === null) return;

        const equipoId = Number(nuevoEquipo);
        const misionId = Number(nuevaMision);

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

    async function reemplazarDatosAsignacion(asignacion: Asignacion) {
        if (!token) return;

        const nuevoEquipo = window.prompt(
            "ID del equipo:",
            String(asignacion.equipoId)
        );

        if (nuevoEquipo === null) return;

        const nuevaMision = window.prompt(
            "ID de la misión:",
            String(asignacion.misionId)
        );

        if (nuevaMision === null) return;

        const equipoId = Number(nuevoEquipo);
        const misionId = Number(nuevaMision);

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

    const errorIntegrantes =
        formulario.formState.errors.integrantesCampos;

    const mensajeErrorIntegrantes =
        (errorIntegrantes as {
            root?: { message?: string };
            message?: string;
        } | undefined)?.root?.message ??
        (errorIntegrantes as {
            message?: string;
        } | undefined)?.message;

    if (!sesion) {
        return (
            <main className={styles.sinSesion}>
                <div className={styles.sinSesionPanel}>
                    <span className={styles.etiqueta}>NEXO / ACCESO</span>
                    <h1>Tu escuadrón te espera.</h1>
                    <p>Inicia sesión para consultar y administrar tus equipos.</p>
                    <Link href="/ingresar" className={styles.botonPrincipal}>
                        Iniciar sesión <span>↗</span>
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className={styles.pagina}>
            <div className={styles.fondoDecorativo} aria-hidden="true" />

            <div className={styles.contenedor}>
                <Link href="/" className={styles.volver}>
                    ← Volver a la campaña
                </Link>

                <header className={styles.encabezado}>
                    <div>
                        <p className={styles.kicker}>PREPARACIÓN DEL ESCUADRÓN</p>
                        <h1>{misionSeleccionada?.nombre ?? "Prepara la operación"}</h1>
                        <p className={styles.descripcion}>
                            Recluta tus unidades. Equilibra los roles. Prepara la operación.
                        </p>
                    </div>

                    <div className={styles.estadoOnline}>
                        <span />
                        OPERADOR CONECTADO
                    </div>
                </header>

                <section className={styles.portada} aria-label="Ciudad NEXO">
                    <div className={styles.portadaImagen}>
                        <Image
                            src={IMAGEN_MISION_NEXO}
                            alt="Ciudad de NEXO: escenario de operaciones"
                            fill
                            priority
                            sizes="(max-width: 900px) 100vw, 1200px"
                            className={styles.imagenCiudad}
                        />
                    </div>
                    <div className={styles.portadaSombra} />

                    <div className={styles.portadaSuperior}>
                        <span>CUARTEL DE OPERACIONES</span>
                        <span>{fields.length}/4 UNIDADES · {misionSeleccionada ? "EN PREPARACIÓN" : "SIN MISIÓN"}</span>
                    </div>

                    <div className={styles.portadaContenido}>
                        <p className={styles.portadaKicker}>
                            {misionSeleccionada ? "OPERACIÓN SELECCIONADA" : "CUARTEL DE OPERACIONES"}
                        </p>
                        <h2>{misionSeleccionada?.nombre ?? "La ciudad cuenta contigo."}</h2>
                        <p>
                            {misionSeleccionada
                                ? `Objetivo: ${formatoNumero(misionSeleccionada.objetivo)} puntos. Reúne un equipo que cumpla los requisitos.`
                                : "Selecciona una misión en el planificador y reúne a tus héroes para comenzar."}
                        </p>
                        <a href="#crear-equipo" className={styles.botonPortada}>
                            Preparar escuadrón <span>↓</span>
                        </a>
                    </div>

                    <div className={styles.plazasEscenario} aria-label="Plazas de reclutamiento">
                        {Array.from({ length: 4 }, (_, index) => {
                            const heroe = heroesSeleccionados[index];
                            return (
                                <a key={index} href="#arsenal" className={styles.plazaReclutamiento}>
                                    <span className={styles.plazaIcono}>{heroe ? "✓" : "+"}</span>
                                    <strong>{heroe?.nombre ?? "Reclutar unidad"}</strong>
                                    <small>Plaza {index + 1}</small>
                                </a>
                            );
                        })}
                    </div>

                    <div className={styles.portadaInferior}>
                        <span>{misiones.length} MISIÓN(ES) DISPONIBLES</span>
                        <span>{heroes.length} AGENTES EN EL ARSENAL</span>
                    </div>
                </section>

                <section className={styles.resumen}>
                    <div>
                        <span className={styles.resumenNumero}>
                            {misiones.length.toString().padStart(2, "0")}
                        </span>
                        <span>MISIONES</span>
                    </div>
                    <div>
                        <span className={styles.resumenNumero}>
                            {heroes.length.toString().padStart(2, "0")}
                        </span>
                        <span>HÉROES</span>
                    </div>
                    <div>
                        <span className={styles.resumenNumero}>
                            {equipos.length.toString().padStart(2, "0")}
                        </span>
                        <span>ESCUADRONES</span>
                    </div>
                    <div>
                        <span className={styles.resumenNumero}>
                            {asignaciones.length.toString().padStart(2, "0")}
                        </span>
                        <span>ASIGNACIONES</span>
                    </div>
                </section>

                {error && (
                    <div className={styles.alertaError} role="alert">
                        <span>!</span>
                        {error}
                    </div>
                )}

                {mensaje && (
                    <div className={styles.alertaExito} role="status">
                        <span>✓</span>
                        {mensaje}
                    </div>
                )}

                {detalle !== null && (
                    <details className={styles.detalleOperacion}>
                        <summary>Ver respuesta de la operación</summary>
                        <pre>{JSON.stringify(detalle, null, 2)}</pre>
                    </details>
                )}

                <section
                    id="crear-equipo"
                    className={styles.seccionConstructor}
                >
                    <div className={styles.tituloSeccion}>
                        <div>
                            <p className={styles.kicker}>02 / RECLUTAMIENTO</p>
                            <h2>Arma tu escuadrón</h2>
                            <p className={styles.subtituloSeccion}>
                                Selecciona la misión y recluta entre dos y cuatro héroes.
                            </p>
                        </div>
                        <span className={styles.contador}>TEAM BUILDER</span>
                    </div>

                    <div className={styles.constructorEquipo}>
                        <div className={styles.formularioEquipo}>
                            {cargandoCatalogo ? (
                                <p className={styles.estadoCarga}>
                                    Cargando catálogo...
                                </p>
                            ) : (
                                <form
                                    onSubmit={formulario.handleSubmit(
                                        manejarCrearEquipo
                                    )}
                                    noValidate
                                >
                                    <div className={styles.campo}>
                                        <label htmlFor="nombre-equipo">
                                            Nombre del escuadrón
                                        </label>
                                        <input
                                            id="nombre-equipo"
                                            placeholder="Ej. Guardianes de NEXO"
                                            {...formulario.register("nombre")}
                                            aria-invalid={Boolean(
                                                formulario.formState.errors.nombre
                                            )}
                                        />
                                        {formulario.formState.errors.nombre && (
                                            <p className={styles.errorCampo} role="alert">
                                                {formulario.formState.errors.nombre.message}
                                            </p>
                                        )}
                                    </div>

                                    <div className={styles.campo}>
                                        <label htmlFor="mision-equipo">
                                            Misión de la operación
                                        </label>
                                        <select
                                            id="mision-equipo"
                                            {...formulario.register("misionId", {
                                                valueAsNumber: true,
                                            })}
                                        >
                                            <option value={0}>
                                                Selecciona una misión
                                            </option>
                                            {misiones.map((mision) => (
                                                <option
                                                    key={mision.id}
                                                    value={mision.id}
                                                >
                                                    {mision.nombre}
                                                </option>
                                            ))}
                                        </select>
                                        {formulario.formState.errors.misionId && (
                                            <p className={styles.errorCampo} role="alert">
                                                {formulario.formState.errors.misionId.message}
                                            </p>
                                        )}
                                    </div>

                                    {misionSeleccionada ? (
                                        <div className={styles.misionActiva}>
                                            <div className={styles.misionActivaTitulo}>
                                                <span>OBJETIVO SELECCIONADO</span>
                                                <strong>{misionSeleccionada.nombre}</strong>
                                            </div>
                                            <div className={styles.misionActivaDatos}>
                                                <div>
                                                    <small>PRESUPUESTO</small>
                                                    <strong>
                                                        {formatoNumero(misionSeleccionada.presupuesto)} cr.
                                                    </strong>
                                                </div>
                                                <div>
                                                    <small>POTENCIA MÍNIMA</small>
                                                    <strong>
                                                        {formatoNumero(misionSeleccionada.objetivo)} pts
                                                    </strong>
                                                </div>
                                            </div>
                                            <div className={styles.rolesMision}>
                                                {misionSeleccionada.rolesRequeridos.map((rol) => (
                                                    <span key={rol}>{rol}</span>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className={styles.avisoMision}>
                                            Selecciona una misión para consultar sus requisitos.
                                        </div>
                                    )}

                                    <div className={styles.integrantesTitulo}>
                                        <div>
                                            <p className={styles.kicker}>FORMACIÓN</p>
                                            <h3>Integrantes del equipo</h3>
                                        </div>
                                        <span>{fields.length} / 4</span>
                                    </div>

                                    <div className={styles.listaIntegrantes}>
                                        {fields.map((field, index) => {
                                            const heroeActual = heroes.find(
                                                (heroe) =>
                                                    heroe.id === Number(
                                                        formulario.watch(
                                                            `integrantesCampos.${index}.heroId`
                                                        )
                                                    )
                                            );

                                            return (
                                                <div
                                                    key={field.id}
                                                    className={styles.filaIntegrante}
                                                >
                                                    <div className={styles.numeroIntegrante}>
                                                        {String(index + 1).padStart(2, "0")}
                                                    </div>

                                                    <div className={styles.selectorIntegrante}>
                                                        <label htmlFor={`integrante-${index}`}>
                                                            UNIDAD / HÉROE {index + 1}
                                                        </label>
                                                        <select
                                                            id={`integrante-${index}`}
                                                            {...formulario.register(
                                                                `integrantesCampos.${index}.heroId`,
                                                                { valueAsNumber: true }
                                                            )}
                                                        >
                                                            <option value={0}>
                                                                Selecciona un héroe
                                                            </option>
                                                            {heroes.map((heroe) => (
                                                                <option
                                                                    key={heroe.id}
                                                                    value={heroe.id}
                                                                    disabled={
                                                                        idsSeleccionados.includes(heroe.id) &&
                                                                        Number(formulario.getValues(
                                                                            `integrantesCampos.${index}.heroId`
                                                                        )) !== heroe.id
                                                                    }
                                                                >
                                                                    {heroe.nombre} · {heroe.rol} · {heroe.coste} cr.
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>

                                                    {heroeActual && (
                                                        <div className={styles.integranteMini}>
                                                            <span>{heroeActual.rol}</span>
                                                            <strong>{heroeActual.coste} cr.</strong>
                                                        </div>
                                                    )}

                                                    <button
                                                        type="button"
                                                        className={styles.botonQuitar}
                                                        onClick={() => remove(index)}
                                                        disabled={fields.length <= 2}
                                                        aria-label={`Quitar héroe ${index + 1}`}
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {mensajeErrorIntegrantes && (
                                        <p className={styles.errorCampo} role="alert">
                                            {mensajeErrorIntegrantes}
                                        </p>
                                    )}

                                    <button
                                        type="button"
                                        className={styles.botonAgregar}
                                        onClick={() => append({ heroId: 0 })}
                                        disabled={fields.length >= 4}
                                    >
                                        <span>＋</span>
                                        Agregar integrante
                                    </button>

                                    <button
                                        type="submit"
                                        className={styles.botonPrincipal}
                                        disabled={procesando || cargandoCatalogo}
                                    >
                                        {procesando ? "Creando escuadrón..." : "Crear escuadrón"}
                                        <span>↗</span>
                                    </button>
                                </form>
                            )}
                        </div>

                        <aside className={styles.panelResumen}>
                            <div className={styles.resumenCabecera}>
                                <span>PLANIFICADOR DE MISIÓN</span>
                                <span className={styles.estadoPreparacion}>
                                    {misionSeleccionada ? "EN PREPARACIÓN" : "SIN MISIÓN"}
                                </span>
                            </div>

                            <h3>
                                {misionSeleccionada
                                    ? misionSeleccionada.nombre
                                    : "Tu próxima operación"}
                            </h3>

                            <p className={styles.resumenDescripcion}>
                                {misionSeleccionada
                                    ? "Equilibra los recursos y cumple las condiciones de esta misión."
                                    : "Selecciona una misión para comenzar a preparar tu escuadrón."}
                            </p>

                            <div className={styles.resumenMetricas}>
                                <div>
                                    <small>UNIDADES</small>
                                    <strong>{heroesSeleccionados.length}/4</strong>
                                </div>
                                <div>
                                    <small>POTENCIA</small>
                                    <strong>{formatoNumero(potenciaActual)}</strong>
                                </div>
                            </div>

                            <div className={styles.presupuesto}>
                                <div>
                                    <span>Presupuesto utilizado</span>
                                    <strong>
                                        {formatoNumero(costeActual)} /{" "}
                                        {formatoNumero(misionSeleccionada?.presupuesto ?? 0)} cr.
                                    </strong>
                                </div>
                                <div className={styles.barraPresupuesto}>
                                    <span
                                        style={{
                                            width: `${
                                                misionSeleccionada?.presupuesto
                                                    ? Math.min(
                                                        100,
                                                        (costeActual /
                                                            misionSeleccionada.presupuesto) *
                                                            100
                                                    )
                                                    : 0
                                            }%`,
                                        }}
                                    />
                                </div>
                                <small>
                                    {misionSeleccionada
                                        ? presupuestoRestante >= 0
                                            ? `Restan ${formatoNumero(presupuestoRestante)} créditos`
                                            : `Exceso de ${formatoNumero(Math.abs(presupuestoRestante))} créditos`
                                        : "Esperando selección de misión"}
                                </small>
                            </div>

                            <div className={styles.validacionRoles}>
                                <h4>Requisitos de rol</h4>
                                {!misionSeleccionada ? (
                                    <p>Selecciona una misión para ver los roles.</p>
                                ) : misionSeleccionada.rolesRequeridos.length === 0 ? (
                                    <p>Esta misión no exige roles específicos.</p>
                                ) : (
                                    misionSeleccionada.rolesRequeridos.map((rol) => (
                                        <div key={rol}>
                                            <span>{rol}</span>
                                            <strong
                                                className={
                                                    rolesActuales.has(rol)
                                                        ? styles.requisitoOk
                                                        : styles.requisitoPendiente
                                                }
                                            >
                                                {rolesActuales.has(rol) ? "✓ LISTO" : "PENDIENTE"}
                                            </strong>
                                        </div>
                                    ))
                                )}
                            </div>

                            {misionSeleccionada && (
                                <div className={styles.estadoValidacion}>
                                    {rolesFaltantes.length === 0 &&
                                    costeActual <= misionSeleccionada.presupuesto &&
                                    heroesSeleccionados.length >= 2
                                        ? "Formación dentro de los requisitos"
                                        : "Formación pendiente de validación"}
                                </div>
                            )}
                        </aside>
                    </div>

                    <div id="arsenal" className={styles.arsenal}>
                        <div className={styles.tituloSeccion}>
                            <div>
                                <p className={styles.kicker}>03 / RECURSOS</p>
                                <h2>Arsenal de héroes</h2>
                            </div>
                            <span className={styles.contador}>
                                {heroes.length} AGENTES
                            </span>
                        </div>

                        {heroes.length === 0 ? (
                            <p className={styles.estadoVacio}>
                                No hay héroes disponibles.
                            </p>
                        ) : (
                            <div className={styles.grillaHeroes}>
                                {heroes.map((heroe, index) => {
                                    const seleccionado =
                                        idsSeleccionados.includes(heroe.id);

                                    return (
                                        <article
                                            key={heroe.id}
                                            className={`${styles.tarjetaHeroe} ${
                                                seleccionado ? styles.heroeElegido : ""
                                            }`}
                                        >
                                            <div className={styles.heroVisual}>
                                                <span className={styles.heroNumero}>
                                                    AGENTE / {String(index + 1).padStart(2, "0")}
                                                </span>
                                                <div className={styles.heroIniciales}>
                                                    {iniciales(heroe.nombre)}
                                                </div>
                                                <span className={styles.heroRol}>
                                                    {heroe.rol}
                                                </span>
                                            </div>

                                            <div className={styles.heroInfo}>
                                                <div className={styles.heroNombre}>
                                                    <div>
                                                        <small>UNIDAD OPERATIVA</small>
                                                        <h3>{heroe.nombre}</h3>
                                                    </div>
                                                    <strong>{heroe.coste}<small> cr.</small></strong>
                                                </div>

                                                <div className={styles.estadisticas}>
                                                    {[
                                                        ["Fuerza", heroe.fuerza],
                                                        ["Intelecto", heroe.inteligencia],
                                                        ["Velocidad", heroe.velocidad],
                                                    ].map(([nombre, valor]) => (
                                                        <div
                                                            key={String(nombre)}
                                                            className={styles.estadistica}
                                                        >
                                                            <div>
                                                                <span>{nombre}</span>
                                                                <strong>{valor}</strong>
                                                            </div>
                                                            <div className={styles.barraEstadistica}>
                                                                <span
                                                                    style={{
                                                                        width: `${Math.min(100, Number(valor))}%`,
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>

                                                <button
                                                    type="button"
                                                    className={styles.botonReclutar}
                                                    disabled={
                                                        fields.length >= 4 ||
                                                        seleccionado
                                                    }
                                                    onClick={() => {
                                                        const vacio = idsSeleccionados.findIndex(
                                                            (id) => id === 0
                                                        );

                                                        if (vacio >= 0) {
                                                            formulario.setValue(
                                                                `integrantesCampos.${vacio}.heroId`,
                                                                heroe.id,
                                                                { shouldValidate: true }
                                                            );
                                                        } else if (fields.length < 4) {
                                                            append({ heroId: heroe.id });
                                                        }
                                                    }}
                                                >
                                                    {seleccionado
                                                        ? "Unidad reclutada ✓"
                                                        : "＋ Reclutar agente"}
                                                </button>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </section>

                <section className={styles.seccionEquipos}>
                    <div className={styles.tituloSeccion}>
                        <div>
                            <p className={styles.kicker}>04 / OPERACIONES GUARDADAS</p>
                            <h2>Mis escuadrones</h2>
                        </div>
                        <button
                            type="button"
                            className={styles.botonActualizar}
                            onClick={() => void consultarDatos()}
                            disabled={cargando || procesando}
                        >
                            {cargando ? "Actualizando..." : "↻ Actualizar listas"}
                        </button>
                    </div>

                    {cargando ? (
                        <p className={styles.estadoCarga}>Consultando escuadrones...</p>
                    ) : equipos.length === 0 ? (
                        <div className={styles.estadoVacio}>
                            <span>＋</span>
                            <h3>Aún no tienes escuadrones.</h3>
                            <p>Crea tu primer equipo y prepáralo para una misión.</p>
                            <a href="#crear-equipo">Crear primer equipo ↗</a>
                        </div>
                    ) : (
                        <div className={styles.grillaEquipos}>
                            {equipos.map((equipo) => {
                                const asignacionesEquipo = asignaciones.filter(
                                    (asignacion) =>
                                        asignacion.equipoId === equipo.id
                                );

                                const nombresHeroes = equipo.integrantes.map(
                                    (id) =>
                                        heroes.find((heroe) => heroe.id === id)?.nombre ??
                                        `Héroe #${id}`
                                );

                                return (
                                    <article
                                        key={equipo.id}
                                        className={styles.tarjetaEquipo}
                                    >
                                        <div className={styles.equipoCabecera}>
                                            <span>ESCUADRÓN / #{equipo.id}</span>
                                            <span className={styles.equipoEstado}>
                                                GUARDADO
                                            </span>
                                        </div>

                                        <h3>{equipo.nombre}</h3>
                                        <p className={styles.equipoDescripcion}>
                                            {asignacionesEquipo.length > 0
                                                ? `${asignacionesEquipo.length} operación(es) asignada(s)`
                                                : "Equipo disponible para asignación"}
                                        </p>

                                        <div className={styles.equipoMetricas}>
                                            <div>
                                                <small>INTEGRANTES</small>
                                                <strong>{equipo.integrantes.length}</strong>
                                            </div>
                                            <div>
                                                <small>COSTE</small>
                                                <strong>{equipo.coste} cr.</strong>
                                            </div>
                                            <div>
                                                <small>POTENCIA</small>
                                                <strong>{equipo.potencia}</strong>
                                            </div>
                                        </div>

                                        <div className={styles.equipoHeroes}>
                                            <span>UNIDADES</span>
                                            <p>{nombresHeroes.join(" · ")}</p>
                                        </div>

                                        <div className={styles.rolesMision}>
                                            {equipo.roles.map((rol) => (
                                                <span key={rol}>{rol}</span>
                                            ))}
                                        </div>

                                        <div className={styles.equipoAcciones}>
                                            <button
                                                type="button"
                                                onClick={() => void consultarEquipo(equipo.id)}
                                                disabled={procesando}
                                            >
                                                Consultar
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => void editarNombre(equipo)}
                                                disabled={procesando}
                                            >
                                                Editar nombre
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => void editarIntegrantes(equipo)}
                                                disabled={procesando}
                                            >
                                                Editar integrantes
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => void reemplazarDatosEquipo(equipo)}
                                                disabled={procesando}
                                            >
                                                Reemplazar
                                            </button>
                                            <button
                                                type="button"
                                                className={styles.accionEliminar}
                                                disabled={procesando}
                                                onClick={() => {
                                                    if (
                                                        window.confirm(
                                                            "¿Eliminar este equipo? Primero debes eliminar sus asignaciones."
                                                        ) && token
                                                    ) {
                                                        void ejecutarOperacion(() =>
                                                            eliminarEquipo(token, equipo.id)
                                                        );
                                                    }
                                                }}
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>

                <section className={styles.seccionAsignaciones}>
                    <div className={styles.tituloSeccion}>
                        <div>
                            <p className={styles.kicker}>05 / DESPLIEGUE</p>
                            <h2>Asignar una operación</h2>
                            <p className={styles.subtituloSeccion}>
                                Vincula uno de tus equipos con una misión mediante GraphQL.
                            </p>
                        </div>
                        <span className={styles.contador}>GRAPHQL</span>
                    </div>

                    <div className={styles.panelAsignacion}>
                        <form
                            className={styles.formAsignacion}
                            onSubmit={manejarCrearAsignacion}
                        >
                            <div className={styles.campo}>
                                <label htmlFor="equipo-asignacion">Escuadrón</label>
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
                                            {equipo.nombre} · #{equipo.id}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className={styles.campo}>
                                <label htmlFor="mision-asignacion">Misión</label>
                                <select
                                    id="mision-asignacion"
                                    value={misionAsignacion}
                                    onChange={(evento) => {
                                        setMisionAsignacion(evento.target.value);
                                        setMisionGraphQL(null);
                                    }}
                                    required
                                >
                                    <option value="">Selecciona una misión</option>
                                    {misiones.map((mision) => (
                                        <option key={mision.id} value={mision.id}>
                                            {mision.nombre} · #{mision.id}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <button
                                type="button"
                                className={styles.botonSecundario}
                                onClick={() => void manejarConsultarMision()}
                                disabled={consultandoMision || !misionAsignacion}
                            >
                                {consultandoMision
                                    ? "Consultando..."
                                    : "Consultar misión"}
                            </button>

                            <button
                                type="submit"
                                className={styles.botonPrincipal}
                                disabled={procesando || equipos.length === 0}
                            >
                                {procesando ? "Asignando..." : "Asignar equipo"}
                                <span>↗</span>
                            </button>
                        </form>

                        {misionGraphQL && (
                            <div className={styles.detalleGraphql}>
                                <span>DETALLE DE MISIÓN / GRAPHQL</span>
                                <h3>{misionGraphQL.nombre}</h3>
                                <p>Lugar: {misionGraphQL.lugar.nombre}</p>
                                <h4>Héroes asociados</h4>
                                {misionGraphQL.heroes.length === 0 ? (
                                    <p>Esta misión no tiene héroes asociados.</p>
                                ) : (
                                    <ul>
                                        {misionGraphQL.heroes.map((heroe) => (
                                            <li key={heroe.id}>
                                                {heroe.nombre} — {heroe.rol}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        )}
                    </div>
                </section>

                <section className={styles.seccionAsignaciones}>
                    <div className={styles.tituloSeccion}>
                        <div>
                            <p className={styles.kicker}>06 / REGISTRO</p>
                            <h2>Asignaciones guardadas</h2>
                        </div>
                        <span className={styles.contador}>
                            {asignaciones.length} REGISTROS
                        </span>
                    </div>

                    {asignaciones.length === 0 ? (
                        <p className={styles.estadoVacio}>
                            Todavía no hay asignaciones registradas.
                        </p>
                    ) : (
                        <div className={styles.grillaAsignaciones}>
                            {asignaciones.map((asignacion) => (
                                <article
                                    key={asignacion.id}
                                    className={styles.tarjetaAsignacion}
                                >
                                    <span>ASIGNACIÓN / #{asignacion.id}</span>
                                    <h3>
                                        {equipos.find(
                                            (equipo) =>
                                                equipo.id === asignacion.equipoId
                                        )?.nombre ?? `Equipo #${asignacion.equipoId}`}
                                    </h3>
                                    <p>
                                        Misión:{" "}
                                        {misiones.find(
                                            (mision) =>
                                                mision.id === asignacion.misionId
                                        )?.nombre ?? `#${asignacion.misionId}`}
                                    </p>
                                    <div className={styles.equipoAcciones}>
                                        <button
                                            type="button"
                                            disabled={procesando}
                                            onClick={() =>
                                                void consultarAsignacion(asignacion.id)
                                            }
                                        >
                                            Consultar
                                        </button>
                                        <button
                                            type="button"
                                            disabled={procesando}
                                            onClick={() =>
                                                void editarAsignacion(asignacion)
                                            }
                                        >
                                            Editar
                                        </button>
                                        <button
                                            type="button"
                                            disabled={procesando}
                                            onClick={() =>
                                                void reemplazarDatosAsignacion(asignacion)
                                            }
                                        >
                                            Reemplazar
                                        </button>
                                        <button
                                            type="button"
                                            className={styles.accionEliminar}
                                            disabled={procesando}
                                            onClick={() => {
                                                if (
                                                    window.confirm(
                                                        "¿Eliminar esta asignación?"
                                                    ) && token
                                                ) {
                                                    void ejecutarOperacion(() =>
                                                        eliminarAsignacion(
                                                            token,
                                                            asignacion.id
                                                        )
                                                    );
                                                }
                                            }}
                                        >
                                            Eliminar
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <footer className={styles.pie}>
                    <span>NEXO / OPERATIONS NETWORK</span>
                    <span>CENTRO DE MANDO · SECTOR 07</span>
                </footer>
            </div>
        </main>
    );
}
