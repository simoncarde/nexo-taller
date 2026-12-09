import { computed, signal } from "@preact/signals-core";

export function crearPresupuesto(limite: number) {
  const costes = signal<number[]>([]);

  const disponible = computed(() => {
    const total = costes.value.reduce((suma, coste) => suma + coste, 0);
    return limite - total;
  });

  function añadir(coste: number): void {
    costes.value = [...costes.value, coste];
  }

  function retirar(indice: number): void {
    if (!Number.isInteger(indice) || indice < 0 || indice >= costes.value.length) {
      return;
    }

    costes.value = costes.value.filter((_, posicion) => posicion !== indice);
  }

  return { costes, disponible, añadir, retirar };
}
