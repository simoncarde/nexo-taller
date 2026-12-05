
import { describe, it, expect } from "vitest";
import type { Heroe } from "../packages/dominio/tipos";
import { reclutarHeroe, sumarCreditos } from "../packages/dominio/reclutar";

    const crearHeroe = (id: number): Heroe => ({
        id,
        nombre: `Heroe ${id}`,
        rol: "Control",
        coste: 20,
        fuerza: 50,
        inteligencia: 60,
        velocidad: 70,
    });

    describe("Reclutamiento inmutable", () => {
    it("añade un héroe sin mutar el equipo original", () => {
        const equipo = Object.freeze([crearHeroe(1)]);
        const original = [...equipo];

        const resultado = reclutarHeroe(equipo as Heroe[], crearHeroe(2));

        expect(resultado).toHaveLength(2);
        expect(equipo).toEqual(original);
        expect(resultado).not.toBe(equipo);
    });

    it("no permite héroes duplicados", () => {
        const heroe = crearHeroe(1);
        const equipo = [heroe];

        const resultado = reclutarHeroe(equipo, heroe);

        expect(resultado).toHaveLength(1);
        expect(resultado).toBe(equipo);
    });

    it("no permite un quinto integrante", () => {
        const equipo = [
        crearHeroe(1),
        crearHeroe(2),
        crearHeroe(3),
        crearHeroe(4),
        ];

        const resultado = reclutarHeroe(equipo, crearHeroe(5));

        expect(resultado).toHaveLength(4);
        expect(resultado).toBe(equipo);
    });

    it("suma 20 + 30 + 40 usando rest", () => {
        expect(sumarCreditos(20, 30, 40)).toBe(90);
    });
});
