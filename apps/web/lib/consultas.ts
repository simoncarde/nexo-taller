import { API } from "./http";

export type HeroeMision = {
    id: number;
    nombre: string;
    rol: string;
};

export type MisionGraphQL = {
    nombre: string;
    lugar: {
        nombre: string;
    };
    heroes: HeroeMision[];
};

export type EntradaAsignarEquipo = {
    equipoId: number;
    misionId: number;
};

export type ResultadoAsignarEquipo = {
    id: number;
    equipoId: number;
    misionId: number;
};

type ErrorGraphQL = {
    message?: string;
};

type RespuestaGraphQL<T> = {
    data?: T;
    errors?: ErrorGraphQL[];
};

async function ejecutarGraphQL<T>(
    query: string,
    variables: Record<string, unknown>,
    token?: string
): Promise<T> {
    // Los errores de red de fetch se propagan para que la interfaz permita reintentar.
    const respuesta = await fetch(`${API}/graphql`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ query, variables }),
    });

    let cuerpo: RespuestaGraphQL<T>;

    try {
        cuerpo = (await respuesta.json()) as RespuestaGraphQL<T>;
    } catch {
        throw new Error("La respuesta de GraphQL no contiene JSON válido.");
    }

    // GraphQL puede responder HTTP 200 y aun así incluir errores.
    if (Array.isArray(cuerpo.errors) && cuerpo.errors.length > 0) {
        const mensajes = cuerpo.errors
            .map((error) => error.message)
            .filter((mensaje): mensaje is string => Boolean(mensaje));

        throw new Error(
            mensajes.length > 0
                ? mensajes.join("; ")
                : "GraphQL devolvió uno o más errores."
        );
    }

    // También rechazamos respuestas HTTP fallidas, aunque incluyan data.
    if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status} en GraphQL.`);
    }

    if (!cuerpo.data) {
        throw new Error("La respuesta de GraphQL no contiene data.");
    }

    return cuerpo.data;
}

export async function consultarMision(id: number): Promise<MisionGraphQL> {
    if (!Number.isInteger(id) || id <= 0) {
        throw new Error("El ID de la misión debe ser un entero positivo.");
    }

    const query = `
        query ConsultarMision($id: Int!) {
            mision(id: $id) {
                nombre
                lugar {
                    nombre
                }
                heroes {
                    id
                    nombre
                    rol
                }
            }
        }
    `;

    const data = await ejecutarGraphQL<{ mision: MisionGraphQL }>(query, { id });

    if (!data.mision) {
        throw new Error("GraphQL no devolvió la misión solicitada.");
    }

    return data.mision;
}

export async function asignarEquipo(
    token: string,
    input: EntradaAsignarEquipo
): Promise<ResultadoAsignarEquipo> {
    if (!token.trim()) {
        throw new Error("Debes iniciar sesión para asignar un equipo.");
    }

    if (
        !Number.isInteger(input.equipoId) ||
        input.equipoId <= 0 ||
        !Number.isInteger(input.misionId) ||
        input.misionId <= 0
    ) {
        throw new Error("Los IDs del equipo y la misión deben ser enteros positivos.");
    }

    const mutation = `
        mutation AsignarEquipo($input: AsignarInput!) {
            asignarEquipo(input: $input) {
                id
                equipoId
                misionId
            }
        }
    `;

    const data = await ejecutarGraphQL<{
        asignarEquipo: ResultadoAsignarEquipo;
    }>(mutation, { input }, token);

    if (!data.asignarEquipo) {
        throw new Error("GraphQL no devolvió la asignación creada.");
    }

    return data.asignarEquipo;
}
