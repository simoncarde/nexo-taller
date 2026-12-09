
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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

// Tipos del catálogo recibido desde la API.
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

export default function MisEquipos() {
    const { sesion } = useSesion();
    // Cadena vacía cuando no hay sesión; las llamadas privadas verifican el token antes de ejecutarse.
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

    const [equipoAsignacion, setEquipoAsignacion] = useState("");
    const [misionAsignacion, setMisionAsignacion] = useState("");
    const [misionGraphQL, setMisionGraphQL] = useState<MisionGraphQL | null>(null);
    const [consultandoMision, setConsultandoMision] = useState(false);

    const [procesando, setProcesando] = useState(false);

    // Esquema de formulario:
    // valida el equipo y además sus requisitos para la misión seleccionada.
    const formularioEquipoSchema = useMemo(
        () =>
            z
                .object({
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
                })
                .superRefine((valores, contexto) => {
                    const integrantes = valores.integrantesCampos.map(
                        (campo) => campo.heroId
                    );

                    // Reutiliza el esquema aprobado del paso 20.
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

                    const heroesSeleccionados = integrantes.map((id) =>
                        heroes.find((heroe) => heroe.id === id)
                    );

                    if (heroesSeleccionados.some((heroe) => !heroe)) {
                        contexto.addIssue({
                            code: "custom",
                            message: "Selecciona héroes válidos del catálogo.",
                            path: ["integrantesCampos"],
                        });
                        return;
                    }

                    const heroesValidos = heroesSeleccionados as HeroeCatalogo[];

                    const costeTotal = heroesValidos.reduce(
                        (total, heroe) => total + heroe.coste,
                        0
                    );

                    if (costeTotal > mision.presupuesto) {
                        contexto.addIssue({
                            code: "custom",
                            message: `El coste del equipo (${costeTotal}) supera el presupuesto de la misión (${mision.presupuesto}).`,
                            path: ["integrantesCampos"],
                        });
                    }

                    const rolesEquipo = new Set(
                        heroesValidos.map((heroe) => heroe.rol)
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
                })
                .transform((valores) => ({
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

    const formulario = useForm<DatosFormulario, unknown, DatosValidados>({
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

    const {
        fields,
        append,
        remove,
    } = useFieldArray({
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

    // Consultar catálogo público: héroes y misiones.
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
                    throw new Error("El catálogo recibido no tiene un formato válido.");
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
                if (!cancelado) {
                    setCargandoCatalogo(false);
                }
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
        // token siempre es string: cuando no hay sesión vale "".
        // La comprobación evita enviar peticiones privadas sin credenciales.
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

                if (errorHTTP.status === 401) {
                    setError("Tu sesión no es válida. Inicia sesión nuevamente.");
                } else {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "No fue posible consultar los datos."
                    );
                }
            } finally {
                if (!cancelado) {
                    setCargando(false);
                }
            }
        }

        void cargarInicial();

        return () => {
            cancelado = true;
        };
    }, [token]);

    // Ejecutar las operaciones REST.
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

    // Crear equipo: solo se envían datos después de validar con Zod.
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

        // Comprobación final del esquema base antes de enviar a la API.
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

    // Consultar misión mediante GraphQL.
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

    // Asignar equipo mediante la mutación GraphQL.
    async function manejarCrearAsignacion(
        evento: React.FormEvent<HTMLFormElement>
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
            const resultado = await asignarEquipo(token, { equipoId, misionId });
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
                    : "No fue posible asignar el equipo. Puedes intentarlo nuevamente."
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

    const errorIntegrantes = formulario.formState.errors.integrantesCampos;
    const mensajeErrorIntegrantes =
        (errorIntegrantes as { root?: { message?: string }; message?: string } | undefined)?.root?.message ??
        (errorIntegrantes as { message?: string } | undefined)?.message;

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

            {error && (
                <p role="alert" style={{ color: "#ff8b8b" }}>
                    {error}
                </p>
            )}

            {mensaje && <p role="status">{mensaje}</p>}

            {detalle !== null && (
                <section>
                    <h2>Resultado de la operación</h2>
                    <pre>{JSON.stringify(detalle, null, 2)}</pre>
                </section>
            )}

            {/* FORMULARIO DE EQUIPO CON REACT HOOK FORM Y ZOD */}
            <section>
                <h2>Crear equipo</h2>

                {cargandoCatalogo ? (
                    <p role="status">Cargando héroes y misiones...</p>
                ) : (
                    <form
                        onSubmit={formulario.handleSubmit(manejarCrearEquipo)}
                        noValidate
                    >
                        <div>
                            <label htmlFor="nombre-equipo">
                                Nombre del equipo
                            </label>

                            <input
                                id="nombre-equipo"
                                placeholder="Ej. Guardianes"
                                {...formulario.register("nombre")}
                                aria-invalid={Boolean(
                                    formulario.formState.errors.nombre
                                )}
                            />

                            {formulario.formState.errors.nombre && (
                                <p role="alert">
                                    {formulario.formState.errors.nombre.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="mision-equipo">
                                Misión para validar presupuesto y roles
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
                                <p role="alert">
                                    {formulario.formState.errors.misionId.message}
                                </p>
                            )}
                        </div>

                        {misionSeleccionada && (
                            <div>
                                <p>
                                    **Presupuesto:** {misionSeleccionada.presupuesto}
                                </p>
                                <p>
                                    **Roles requeridos:**{" "}
                                    {misionSeleccionada.rolesRequeridos.join(", ")}
                                </p>
                                <p>
                                    **Coste seleccionado:** {costeActual}
                                </p>
                            </div>
                        )}

                        <div>
                            <h3>Integrantes del equipo</h3>

                            {fields.map((field, index) => (
                                <div
                                    key={field.id}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "10px",
                                        marginBottom: "12px",
                                    }}
                                >
                                    <div>
                                        <label htmlFor={`integrante-${index}`}>
                                            Héroe {index + 1}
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
                                                >
                                                    {heroe.nombre} — {heroe.rol} —
                                                    Coste: {heroe.coste}
                                                </option>
                                            ))}
                                        </select>

                                        {formulario.formState.errors
                                            .integrantesCampos?.[index]?.heroId && (
                                            <p role="alert">
                                                {
                                                    formulario.formState.errors
                                                        .integrantesCampos[index]
                                                        ?.heroId?.message
                                                }
                                            </p>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => remove(index)}
                                        disabled={fields.length <= 1}
                                    >
                                        Quitar
                                    </button>
                                </div>
                            ))}

                            {mensajeErrorIntegrantes && (
                                <p role="alert" style={{ color: "#ff8b8b" }}>
                                    {mensajeErrorIntegrantes}
                                </p>
                            )}

                            {fields.length < 2 && (
                                <p role="alert" style={{ color: "#ff8b8b" }}>
                                    El equipo debe tener al menos 2 integrantes.
                                </p>
                            )}

                            <button
                                type="button"
                                onClick={() => append({ heroId: 0 })}
                                disabled={fields.length >= 4}
                            >
                                Agregar integrante
                            </button>
                        </div>

                        <button
                            type="submit"
                            disabled={procesando || cargandoCatalogo}
                        >
                            {procesando ? "Creando equipo..." : "Crear equipo"}
                        </button>
                    </form>
                )}
            </section>

            {/* LISTADO Y OPERACIONES DE EQUIPOS */}
            <section>
                <h2>Equipos ({equipos.length})</h2>

                {cargando && <p>Cargando equipos...</p>}

                {!cargando && equipos.length === 0 && (
                    <p>No tienes equipos registrados.</p>
                )}

                {equipos.map((equipo) => (
                    <article
                        key={equipo.id}
                        style={{
                            border: "1px solid #52615c",
                            borderRadius: "10px",
                            padding: "16px",
                            marginBottom: "16px",
                        }}
                    >
                        <h3>{equipo.nombre}</h3>
                        <p>ID: {equipo.id}</p>
                        <p>Integrantes: {equipo.integrantes.join(", ")}</p>
                        <p>Coste: {equipo.coste}</p>
                        <p>Potencia: {equipo.potencia}</p>
                        <p>Roles: {equipo.roles.join(", ")}</p>

                        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                            <button
                                type="button"
                                disabled={procesando}
                                onClick={() => void consultarEquipo(equipo.id)}
                            >
                                Consultar
                            </button>

                            <button
                                type="button"
                                disabled={procesando}
                                onClick={() => void editarNombre(equipo)}
                            >
                                Editar nombre (PATCH)
                            </button>

                            <button
                                type="button"
                                disabled={procesando}
                                onClick={() => void editarIntegrantes(equipo)}
                            >
                                Editar integrantes (PATCH)
                            </button>

                            <button
                                type="button"
                                disabled={procesando}
                                onClick={() => void reemplazarDatosEquipo(equipo)}
                            >
                                Reemplazar (PUT)
                            </button>

                            <button
                                type="button"
                                disabled={procesando}
                                onClick={() => {
                                    if (
                                        window.confirm(
                                            "¿Eliminar este equipo? Primero debes eliminar sus asignaciones."
                                        ) &&
                                        token
                                    ) {
                                        void ejecutarOperacion(() =>
                                            eliminarEquipo(token, equipo.id)
                                        );
                                    }
                                }}
                            >
                                Eliminar equipo
                            </button>
                        </div>
                    </article>
                ))}
            </section>

            {/* FORMULARIO DE ASIGNACIONES */}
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
                        onChange={(evento) => {
                            setMisionAsignacion(evento.target.value);
                            setMisionGraphQL(null);
                        }}
                        required
                    />

                    <button
                        type="button"
                        onClick={() => void manejarConsultarMision()}
                        disabled={consultandoMision || !misionAsignacion}
                    >
                        {consultandoMision ? "Consultando misión..." : "Consultar misión (GraphQL)"}
                    </button>

                    {misionGraphQL && (
                        <section aria-label="Detalle de misión">
                            <h3>{misionGraphQL.nombre}</h3>
                            <p>Lugar: {misionGraphQL.lugar.nombre}</p>
                            <h4>Héroes requeridos</h4>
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
                        </section>
                    )}

                    <button
                        type="submit"
                        disabled={procesando || equipos.length === 0}
                    >
                        {procesando ? "Asignando..." : "Asignar equipo (GraphQL)"}
                    </button>
                </form>
            </section>

            {/* LISTADO Y OPERACIONES DE ASIGNACIONES */}
            <section>
                <h2>Asignaciones ({asignaciones.length})</h2>

                {asignaciones.length === 0 && (
                    <p>No tienes asignaciones registradas.</p>
                )}

                {asignaciones.map((asignacion) => (
                    <article
                        key={asignacion.id}
                        style={{
                            border: "1px solid #52615c",
                            borderRadius: "10px",
                            padding: "16px",
                            marginBottom: "16px",
                        }}
                    >
                        <h3>Asignación #{asignacion.id}</h3>
                        <p>Equipo: {asignacion.equipoId}</p>
                        <p>Misión: {asignacion.misionId}</p>

                        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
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
                                onClick={() => void editarAsignacion(asignacion)}
                            >
                                Editar (PATCH)
                            </button>

                            <button
                                type="button"
                                disabled={procesando}
                                onClick={() =>
                                    void reemplazarDatosAsignacion(asignacion)
                                }
                            >
                                Reemplazar (PUT)
                            </button>

                            <button
                                type="button"
                                disabled={procesando}
                                onClick={() => {
                                    if (
                                        window.confirm(
                                            "¿Eliminar esta asignación?"
                                        ) &&
                                        token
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
                                Eliminar asignación
                            </button>
                        </div>
                    </article>
                ))}
            </section>
        </main>
    );
}
