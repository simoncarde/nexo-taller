import { solicitar } from "./http";
import { interpretarEquipo } from "./respuestaEquipo";
import type { EntradaEquipo, Equipo } from "./tipos-api";

function esEquipo(datos: unknown): datos is Equipo {
    return interpretarEquipo(datos).ok;
}

function esListaEquipos(datos: unknown): datos is Equipo[] {
    return Array.isArray(datos) && datos.every(esEquipo);
}

export function listarEquipos(token: string): Promise<Equipo[]> {
    return solicitar("/equipos", token, {}, esListaEquipos);
}

export function obtenerEquipo(
    token: string,
    id: number
): Promise<Equipo> {
    return solicitar(`/equipos/${id}`, token, {}, esEquipo);
}

export async function crearEquipo(
    token: string,
    datos: EntradaEquipo
): Promise<Equipo> {
    // Primero se procesa la respuesta HTTP. Los errores 4xx/5xx y de red
    // permanecen diferenciados de una respuesta 2xx con JSON inválido.
    const cuerpo = await solicitar<unknown>(
        "/equipos",
        token,
        {
            method: "POST",
            body: JSON.stringify(datos),
        }
    );

    // El JSON exitoso se valida en runtime antes de devolverlo a la UI.
    const resultado = interpretarEquipo(cuerpo);

    if (!resultado.ok) {
        throw new Error(resultado.error);
    }

    return resultado.equipo;
}

export function reemplazarEquipo(
    token: string,
    id: number,
    datos: EntradaEquipo
): Promise<Equipo> {
    return solicitar(
        `/equipos/${id}`,
        token,
        {
        method: "PUT",
        body: JSON.stringify(datos),
        },
        esEquipo
    );
}

export function actualizarEquipo(
    token: string,
    id: number,
    cambios: Partial<EntradaEquipo>
): Promise<Equipo> {
    return solicitar(
        `/equipos/${id}`,
        token,
        {
        method: "PATCH",
        body: JSON.stringify(cambios),
        },
        esEquipo
    );
}

export async function eliminarEquipo(
    token: string,
    id: number
): Promise<void> {
    await solicitar<void>(`/equipos/${id}`, token, {
        method: "DELETE",
    });
}
