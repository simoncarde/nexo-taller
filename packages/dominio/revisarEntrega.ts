export type Evidencia = {
  paso: number;
  ruta: string;
  simbolo: string;
  prueba: string;
};

export function revisarEntrega(
  evidencias: Evidencia[]
): { lista: boolean; faltantes: number[] } {
  const faltantes: number[] = [];

  for (let paso = 1; paso <= 29; paso++) {
    const registros = evidencias.filter(
      (evidencia) => evidencia.paso === paso
    );

    // Cada paso debe tener exactamente una evidencia.
    if (registros.length !== 1) {
      faltantes.push(paso);
      continue;
    }

    const evidencia = registros[0];
    const completa =
      typeof evidencia.ruta === "string" && evidencia.ruta.trim().length > 0 &&
      typeof evidencia.simbolo === "string" && evidencia.simbolo.trim().length > 0 &&
      typeof evidencia.prueba === "string" && evidencia.prueba.trim().length > 0;

    if (!completa) faltantes.push(paso);
  }

  return {
    lista: faltantes.length === 0,
    faltantes,
  };
}
