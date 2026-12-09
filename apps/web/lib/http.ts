export const API =
    "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

export type ErrorHTTP = Error & {
    status?: number;
};

export async function solicitar<T>(
    ruta: string,
    token: string,
    opciones: RequestInit = {},
    validar?: (datos: unknown) => datos is T
): Promise<T> {
    const respuesta = await fetch(`${API}${ruta}`, {
        ...opciones,
        headers: {
        Authorization: `Bearer ${token}`,
        ...(opciones.body ? { "Content-Type": "application/json" } : {}),
        ...opciones.headers,
        },
    });

    if (!respuesta.ok) {
        let mensaje = `Error HTTP ${respuesta.status}`;

        try {
        const datos = await respuesta.json();

        if (typeof datos.error === "string") {
            mensaje = datos.error;
        } else if (datos.error && typeof datos.error === "object") {
            mensaje =
            datos.error.message ??
            datos.error.mensaje ??
            mensaje;
        } else {
            mensaje = datos.message ?? datos.mensaje ?? mensaje;
        }
        } catch {
        // Conserva el mensaje HTTP si no hay JSON.
        }

        const error = new Error(mensaje) as ErrorHTTP;
        error.status = respuesta.status;
        throw error;
    }

    if (respuesta.status === 204) {
        return undefined as T;
    }

    let datos: unknown;

    try {
        datos = await respuesta.json();
    } catch {
        throw new Error("Respuesta inválida");
    }

    if (validar && !validar(datos)) {
        throw new Error("Respuesta inválida");
    }

    return datos as T;
}
