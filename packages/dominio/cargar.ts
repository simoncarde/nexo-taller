import type { Heroe } from "./tipos";

export const calcularPuntuacion = (heroe: Heroe): number => {
    return Math.round(
        (heroe.fuerza + heroe.inteligencia + heroe.velocidad) / 3
    );
};

export const cargarJson = async <T>(
    url: string,
    signal?: AbortSignal
    ): Promise<T> => {
    const respuesta = await fetch(url, { signal });

    if (!respuesta.ok) {
        throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    return (await respuesta.json()) as T;
};

export const cargarEnParalelo = async <T>(
    ...peticiones: Promise<T>[]
    ): Promise<T[]> => {
    return Promise.all(peticiones);
};

export const cargar = cargarJson;

export const cargarJSON = cargarJson;