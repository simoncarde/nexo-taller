import { solicitar } from "./http";
import type { EntradaAsignacion, Asignacion } from "./tipos-api";

function esAsignacion(datos: unknown): datos is Asignacion {
    if (!datos || typeof datos !== "object") return false;

    const asignacion = datos as Record<string, unknown>;

    return (
        typeof asignacion.id === "number" &&
        typeof asignacion.usuarioId === "number" &&
        typeof asignacion.equipoId === "number" &&
        typeof asignacion.misionId === "number"
    );
}

function esListaAsignaciones(datos: unknown): datos is Asignacion[] {
    return Array.isArray(datos) && datos.every(esAsignacion);
}

export function listarAsignaciones(
    token: string
): Promise<Asignacion[]> {
    return solicitar("/asignaciones", token, {}, esListaAsignaciones);
}

export function obtenerAsignacion(
    token: string,
    id: number
    ): Promise<Asignacion> {
    return solicitar(`/asignaciones/${id}`, token, {}, esAsignacion);
}

export function crearAsignacion(
    token: string,
    datos: EntradaAsignacion
): Promise<Asignacion> {
    return solicitar(
        "/asignaciones",
        token,
        {
        method: "POST",
        body: JSON.stringify(datos),
        },
        esAsignacion
    );
}

export function reemplazarAsignacion(
    token: string,
    id: number,
    datos: EntradaAsignacion
): Promise<Asignacion> {
    return solicitar(
        `/asignaciones/${id}`,
        token,
        {
        method: "PUT",
        body: JSON.stringify(datos),
        },
        esAsignacion
    );
}

export function actualizarAsignacion(
    token: string,
    id: number,
    cambios: Partial<EntradaAsignacion>
): Promise<Asignacion> {
    return solicitar(
        `/asignaciones/${id}`,
        token,
        {
        method: "PATCH",
        body: JSON.stringify(cambios),
        },
        esAsignacion
    );
}

export async function eliminarAsignacion(
    token: string,
    id: number
    ): Promise<void> {
    await solicitar<void>(`/asignaciones/${id}`, token, {
        method: "DELETE",
    });
}
