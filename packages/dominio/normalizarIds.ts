/**
 * Normaliza una selección externa de identificadores.
 * Solo conserva números enteros positivos y elimina duplicados sin mutar la entrada.
 */
export function normalizarIds(valor: unknown): number[] {
  if (!Array.isArray(valor)) {
    return [];
  }

  const ids = new Set<number>();

  for (const elemento of valor) {
    if (
      typeof elemento === "number" &&
      Number.isInteger(elemento) &&
      elemento > 0
    ) {
      ids.add(elemento);
    }
  }

  return [...ids];
}
