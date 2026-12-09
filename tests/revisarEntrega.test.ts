import { describe, expect, it } from "vitest";
import { revisarEntrega, type Evidencia } from "../packages/dominio/revisarEntrega";

const crearEvidencias = (): Evidencia[] =>
  Array.from({ length: 29 }, (_, indice) => ({
    paso: indice + 1,
    ruta: `src/paso-${indice + 1}.ts`,
    simbolo: `paso${indice + 1}`,
    prueba: `prueba del paso ${indice + 1}`,
  }));

describe("revisarEntrega", () => {
  it("marca como completa una entrega con los 29 pasos", () => {
    expect(revisarEntrega(crearEvidencias())).toEqual({
      lista: true,
      faltantes: [],
    });
  });

  it("devuelve los pasos ausentes ordenados", () => {
    const evidencias = crearEvidencias().filter(
      (evidencia) => evidencia.paso !== 4 && evidencia.paso !== 19
    );

    expect(revisarEntrega(evidencias)).toEqual({
      lista: false,
      faltantes: [4, 19],
    });
  });

  it("considera pendiente un paso duplicado", () => {
    const evidencias = crearEvidencias();
    evidencias.push({ ...evidencias[2] });

    expect(revisarEntrega(evidencias)).toEqual({
      lista: false,
      faltantes: [3],
    });
  });

  it("considera vacíos los campos que solo contienen espacios", () => {
    const evidencias = crearEvidencias();
    evidencias[5].ruta = "   ";
    evidencias[10].simbolo = "  ";
    evidencias[15].prueba = "\t  ";

    expect(revisarEntrega(evidencias)).toEqual({
      lista: false,
      faltantes: [6, 11, 16],
    });
  });

  it("ignora los números de paso fuera del rango 1–29", () => {
    const evidencias = crearEvidencias();
    evidencias.push(
      { paso: 0, ruta: "x", simbolo: "x", prueba: "x" },
      { paso: 30, ruta: "x", simbolo: "x", prueba: "x" }
    );

    expect(revisarEntrega(evidencias)).toEqual({
      lista: true,
      faltantes: [],
    });
  });

  it("detecta simultáneamente un paso ausente y uno duplicado", () => {
    const evidencias = crearEvidencias().filter(
      (evidencia) => evidencia.paso !== 8
    );
    evidencias.push({ ...evidencias[0] });

    expect(revisarEntrega(evidencias)).toEqual({
      lista: false,
      faltantes: [1, 8],
    });
  });
});
