import type { Heroe } from "./tipos";

export const reclutarHeroe = (
    equipo: Heroe[],
    heroe: Heroe
): Heroe[] => {
    const yaExiste = equipo.some(
        (integrante) => integrante.id === heroe.id
        );

    if (yaExiste || equipo.length >= 4) {
        return equipo;
    }

    return [...equipo, heroe];
};

export const sumarCreditos = (...valores: number[]): number => {
    return valores.reduce((total, valor) => total + valor, 0);
};

export const sumarValores = sumarCreditos;

export const reclutar = reclutarHeroe;
