import type { Mision } from "./tipos";

type DatosMision = Pick<Mision, "nombre" | "presupuesto">;

export const crearEtiqueta = (
    mision?: DatosMision | null
    ): DatosMision => {
    const datos = {
        nombre: mision?.nombre,
        presupuesto: mision?.presupuesto,
    };

    const {
        nombre = "Sin misión",
        presupuesto = 100,
    } = datos;

    return {
        nombre,
        presupuesto,
    };
};

export const etiquetaMision = crearEtiqueta;
