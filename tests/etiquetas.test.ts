import { describe, it, expect } from "vitest";
import { crearEtiqueta } from "../packages/dominio/etiqueta";

describe("Etiquetas de misiones", () => {
    it("muestra los valores por defecto cuando no hay misión", () => {
        expect(crearEtiqueta()).toEqual({
        nombre: "Sin misión",
        presupuesto: 100,
        });

        expect(crearEtiqueta(null)).toEqual({
        nombre: "Sin misión",
        presupuesto: 100,
        });
    });

    it("conserva un presupuesto igual a cero", () => {
        expect(
        crearEtiqueta({
            nombre: "Operación NEXO",
            presupuesto: 0,
        })
        ).toEqual({
        nombre: "Operación NEXO",
        presupuesto: 0,
        });
    });

    it("conserva un nombre vacío", () => {
        expect(
        crearEtiqueta({
            nombre: "",
            presupuesto: 50,
        })
        ).toEqual({
        nombre: "",
        presupuesto: 50,
        });
    });
});
