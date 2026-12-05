import type { Heroe } from "./tipos";

export type ResumenEquipo = {
    coste: number;
    potencia: number;
    roles: string[];
};

export const calcularCoste = (heroes: Heroe[]): number => {
    return heroes.reduce((total, heroe) => total + heroe.coste, 0);
};

export const calcularPotencia = (heroes: Heroe[]): number => {
    const total = heroes.reduce(
        (total, heroe) =>
            total + heroe.fuerza + heroe.inteligencia + heroe.velocidad,
        0
    );
    return Math.round(total / 3);
};

export const obtenerRoles = (heroes: Heroe[]): string[] => {
    return [...new Set(heroes.map((heroe) => heroe.rol))]
};

export const resumirEquipo = (heroes: Heroe[]): ResumenEquipo => {
    return {
        coste: calcularCoste(heroes),
        potencia: calcularPotencia(heroes),
        roles: obtenerRoles(heroes),
    };
};

export const buscarHeroe = (
    heroes: Heroe[],
    id: number
): Heroe | undefined => {
    return heroes.find((heroe) => heroe.id === id);
};

export const tieneRol = (heroes: Heroe[], rol: string): boolean => {
    return heroes.some((heroe) => heroe.rol === rol);
};

export const todosTienenCosteValido = (heroes: Heroe[]): boolean => {
    return heroes.every((heroe) => heroe.coste >= 0);
};

export const filtrarPorRol = (heroes: Heroe[], rol:string): Heroe[] => {
    return heroes.filter((heroe) => heroe.rol === rol);
}