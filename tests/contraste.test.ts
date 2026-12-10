import { describe, expect, it } from "vitest";
import {
  luminancia,
  contraste,
  cumpleAA,
} from "../packages/estilos/contraste";

describe("Contraste WCAG", () => {
  it("calcula correctamente la luminancia del blanco y negro", () => {
    expect(luminancia("#000000")).toBe(0);
    expect(luminancia("#ffffff")).toBe(1);
  });

  it("calcula el contraste de negro sobre blanco en cualquier orden", () => {
    expect(contraste("#000000", "#ffffff")).toBe(21);
    expect(contraste("#ffffff", "#000000")).toBe(21);
  });

  it("calcula el contraste de lima sobre el fondo NEXO", () => {
    expect(contraste("#c9ee85", "#0c181a")).toBe(13.82);
  });

  it("rechaza texto gris sobre blanco para tamaño normal", () => {
    expect(cumpleAA("#777777", "#ffffff")).toBe(false);
  });

  it("acepta texto gris sobre blanco cuando es grande", () => {
    expect(cumpleAA("#777777", "#ffffff", true)).toBe(true);
  });

  it("rechaza colores hexadecimales inválidos", () => {
    expect(() => luminancia("#fff")).toThrow();
    expect(() => luminancia("ffffff")).toThrow();
    expect(() => luminancia("#gggggg")).toThrow();
  });
});