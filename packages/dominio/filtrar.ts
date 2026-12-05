import type { Heroe } from "./tipos";

export const filtrarHeroes = (
    heroes: Heroe[],
    busqueda: string
): Heroe[] => {
    const termino = busqueda.trim().toLowerCase();

    if(!termino) {
        return heroes;
    }

    return heroes.filter((heroe) =>
    heroe.nombre.toLowerCase().includes(termino));
};