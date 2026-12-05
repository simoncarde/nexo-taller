
import { describe, it, expect, vi, afterEach } from "vitest";
import { cargarJson, cargarEnParalelo, } from "../packages/dominio/cargar";

    afterEach(() => {
    vi.unstubAllGlobals();
    });

    describe("Carga asíncrona", () => {
    it("devuelve el JSON cuando la respuesta es 200", async () => {
        const datos = { nombre: "Eco" };

        vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => datos,
        })
        );

        const resultado = await cargarJson("/api/heroes");

        expect(resultado).toEqual(datos);
    });

    it("rechaza una respuesta 404", async () => {
        vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
            ok: false,
            status: 404,
        })
        );

        await expect(cargarJson("/api/inexistente")).rejects.toThrow(
        "Error HTTP: 404"
        );
    });

    it("envía la señal de cancelación a fetch", async () => {
        const controller = new AbortController();

        const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ heroes: [] }),
        });

        vi.stubGlobal("fetch", fetchMock);

        await cargarJson("/api/heroes", controller.signal);

        expect(fetchMock).toHaveBeenCalledWith("/api/heroes", {
        signal: controller.signal,
        });
    });

    it("carga varias promesas en paralelo", async () => {
        const resultados = await cargarEnParalelo(
        Promise.resolve(20),
        Promise.resolve(30),
        Promise.resolve(40)
        );

        expect(resultados).toEqual([20, 30, 40]);
    });
});
