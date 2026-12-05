
import { describe, it, expect } from "vitest";
import { equipoReducer } from "../packages/dominio/equipoReducer";

describe("Reducer del equipo", () => {
    it("agrega un ID sin mutar el estado original", () => {
        const estado = Object.freeze([1, 2]) as unknown as number[];

        const resultado = equipoReducer(estado, {
        type: "AGREGAR",
        id: 3,
        });

        expect(resultado).toEqual([1, 2, 3]);
        expect(resultado).not.toBe(estado);
        expect(estado).toEqual([1, 2]);
    });

    it("rechaza IDs duplicados", () => {
        const estado = [1, 2];

        const resultado = equipoReducer(estado, {
        type: "AGREGAR",
        id: 2,
        });

        expect(resultado).toEqual([1, 2]);
        expect(resultado).toBe(estado);
    });

    it("rechaza un quinto ID", () => {
        const estado = [1, 2, 3, 4];

        const resultado = equipoReducer(estado, {
        type: "AGREGAR",
        id: 5,
        });

        expect(resultado).toEqual([1, 2, 3, 4]);
        expect(resultado).toBe(estado);
    });

    it("retira un ID del equipo", () => {
        expect(
        equipoReducer([1, 2, 3], {
            type: "RETIRAR",
            id: 2,
        })
        ).toEqual([1, 3]);
    });

    it("vacía el equipo", () => {
        expect(
        equipoReducer([1, 2, 3], { type: "VACIAR" })
        ).toEqual([]);
    });
});
