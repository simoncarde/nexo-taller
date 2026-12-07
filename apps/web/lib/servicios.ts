
const API_NEXO="https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

type ErrorHTTP = Error & {
    status: number;
};

async function procesarRespuesta(
    respuesta: Response
    ): Promise<unknown> {
    if (!respuesta.ok) {
        let mensaje = `Error HTTP ${respuesta.status}`;

        try {
        const datos = await respuesta.json();
        const errorAPI = datos.error;

        if (typeof errorAPI === "object" && errorAPI !== null) {
            mensaje =
            errorAPI.mensaje ??
            errorAPI.message ??
            mensaje;
        } else if (typeof errorAPI === "string") {
            mensaje = errorAPI;
        } else {
            mensaje =
            datos.mensaje ??
            datos.message ??
            mensaje;
        }
        } catch {
        // Conserva el mensaje HTTP si la respuesta no contiene JSON.
        }

        const error = new Error(mensaje) as ErrorHTTP;
        error.status = respuesta.status;
        throw error;
    }

    return respuesta.json();
}

export async function obtenerHeroes(
    pagina: number
    ): Promise<unknown> {
    const respuesta = await fetch(
        `${API_NEXO}/heroes?pagina=${pagina}`
    );

    return procesarRespuesta(respuesta);
}

export async function obtenerHeroe(
    id: number
    ): Promise<unknown> {
    const respuesta = await fetch(
        `${API_NEXO}/heroes/${id}`
    );

    return procesarRespuesta(respuesta);
}

export async function crearEquipo(
    token: string,
    datos: unknown
    ): Promise<unknown> {
    const respuesta = await fetch(`${API_NEXO}/equipos`, {
        method: "POST",
        headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(datos),
    });

    return procesarRespuesta(respuesta);
}
