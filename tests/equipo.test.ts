import { describe, expect, it } from "vitest";
import { equipoReducer } from "../packages/dominio/equipoReducer";
import { probarReducer } from "./equipo.contrato";

describe("Contrato del reducer del equipo", () => {
  it("acepta el equipoReducer del proyecto", () => {
    expect(probarReducer(equipoReducer)).toBe(true);
  });

  it("rechaza un reducer que permite integrantes duplicados", () => {
    const reducerConDuplicados = (estado: number[], accion: { tipo: string; id?: number }) => {
      if (accion.tipo === "AGREGAR" && accion.id !== undefined) {
        return [...estado, accion.id];
      }
      if (accion.tipo === "RETIRAR") {
        return estado.filter((id) => id !== accion.id);
      }
      if (accion.tipo === "VACIAR") {
        return [];
      }
      return estado;
    };

    expect(probarReducer(reducerConDuplicados)).toBe(false);
  });

  it("rechaza un reducer que permite un quinto integrante", () => {
    const reducerSinMaximo = (estado: number[], accion: { tipo: string; id?: number }) => {
      if (accion.tipo === "AGREGAR" && accion.id !== undefined && !estado.includes(accion.id)) {
        return [...estado, accion.id];
      }
      if (accion.tipo === "RETIRAR") {
        return estado.filter((id) => id !== accion.id);
      }
      if (accion.tipo === "VACIAR") {
        return [];
      }
      return estado;
    };

    expect(probarReducer(reducerSinMaximo)).toBe(false);
  });

  it("rechaza un reducer que muta el array original al agregar", () => {
    const reducerQueMuta = (estado: number[], accion: { tipo: string; id?: number }) => {
      if (accion.tipo === "AGREGAR" && accion.id !== undefined) {
        estado.push(accion.id);
      } else if (accion.tipo === "RETIRAR") {
        const indice = estado.indexOf(accion.id ?? -1);
        if (indice !== -1) estado.splice(indice, 1);
      } else if (accion.tipo === "VACIAR") {
        estado.length = 0;
      }
      return estado;
    };

    expect(probarReducer(reducerQueMuta)).toBe(false);
  });

  it("devuelve false si el reducer lanza una excepción", () => {
    const reducerQueFalla = () => {
      throw new Error("Fallo intencional");
    };

    expect(probarReducer(reducerQueFalla)).toBe(false);
  });
});
