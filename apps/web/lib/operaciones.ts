export const API = process.env.NEXT_PUBLIC_NEXO_API ?? "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

type ErrorHTTP = Error & {
    status: number,
};

async function procesarRespuesta(respuesta: Response): Promise<unknown> {
    if (!respuesta.ok) {
        let mensaje = `Error HTTP ${respuesta.status}`;

        try {
            const datos = await respuesta.json();

            if (typeof datos.error === "string") {
                mensaje = datos.error;
            } else if (typeof datos.error === "object" && datos.error !== null) {
                mensaje = datos.error.mensaje ?? datos.error.message ?? mensaje;
            } else {
                mensaje = datos.mensaje ?? datos.message ?? mensaje;
            }
        } catch {
            /* Conservamos el mensaje HTTP si no hay JSON. */
        }
        const error = new Error(mensaje) as ErrorHTTP;
        error.status = respuesta.status;
        throw error;
    }
    if (respuesta.status === 204) {
        return undefined;
    }

    return respuesta.json();
}

export async function listarEquipos(token: string) {
    const respuesta = await fetch(`${API}/equipos`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return procesarRespuesta(respuesta);
}

export async function obtenerEquipo(token: string, id: number) {
    const respuesta = await fetch(`${API}/equipos/${id}`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    return procesarRespuesta(respuesta);
}

export async function crearEquipo(token: string, datos: Record<string, unknown>) {
    const respuesta = await fetch(`${API}/equipos`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(datos),
    });
    return procesarRespuesta(respuesta);
}

export async function reemplazarEquipo(token: string, id: number, datos: Record<string, unknown>) {
    const respuesta = await fetch(`${API}/equipos/${id}`, {
        method: "PUT",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(datos),
    });
    return procesarRespuesta(respuesta);
}

export async function actualizarEquipo(token: string, id: number, cambios: Record<string, unknown>) {
    const respuesta = await fetch(`${API}/equipos/${id}`, {
        method: "PATCH",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(cambios),
    });
    return procesarRespuesta(respuesta);
}

export async function eliminarEquipo(token: string, id: number) {
    const respuesta = await fetch(`${API}/equipos/${id}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    await procesarRespuesta(respuesta);
    return undefined;
}

export async function listarAsignaciones(token: string) {
    const respuesta = await fetch(`${API}/asignaciones`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return procesarRespuesta(respuesta);
}

export async function obtenerAsignacion(token: string, id: number) {
    const respuesta = await fetch(`${API}/asignaciones/${id}`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return procesarRespuesta(respuesta);
}

export async function crearAsignacion(token: string, datos: Record<string, unknown>) {
    const respuesta = await fetch(`${API}/asignaciones`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(datos),
    });
    return procesarRespuesta(respuesta);
}

export async function reemplazarAsignacion(token: string, id: number, datos: Record<string, unknown>) {
    const respuesta = await fetch(`${API}/asignaciones/${id}`, {
        method: "PUT",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(datos),
    });
    return procesarRespuesta(respuesta);
}

export async function actualizarAsignacion(token: string, id: number, cambios: Record<string, unknown>) {
    const respuesta = await fetch(`${API}/asignaciones/${id}`, {
        method: "PATCH",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(cambios),
    });
    return procesarRespuesta(respuesta);
}

export async function eliminarAsignacion(token: string, id: number) {
    const respuesta = await fetch(`${API}/asignaciones/${id}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    await procesarRespuesta(respuesta);
    return undefined;
}