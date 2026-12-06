import { describe, it, expect } from "vitest";
import { CatalogoSchema } from "../packages/dominio/esquemas";
import { catalogoInvalido } from "./fixtures/catalogo-invalido";

describe("Validación del catálogo NEXO", () => {
  it("rechaza un héroe cuyo coste llega como texto", () => {
    const resultado = CatalogoSchema.safeParse(catalogoInvalido);

    expect(resultado.success).toBe(false);
  });
});
