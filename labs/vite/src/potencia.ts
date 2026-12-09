export type FuncionMedia = (
  fuerza: number,
  inteligencia: number,
  velocidad: number,
) => number;

export type MotorPotencia = {
  media: FuncionMedia;
  nombre: "WebAssembly" | "JavaScript (respaldo)";
  tiempoCargaMs: number;
  error?: string;
};

export const calcularMediaJavaScript: FuncionMedia = (
  fuerza,
  inteligencia,
  velocidad,
) => (fuerza + inteligencia + velocidad) / 3;

const casosParidad: [number, number, number][] = [
  [60, 61, 61],
  [0, 0, 0],
  [10, 20, 30],
  [1.5, 2.25, 3.75],
];

function comprobarParidad(mediaWasm: FuncionMedia): boolean {
  return casosParidad.every((valores) => {
    const esperado = calcularMediaJavaScript(...valores);
    const obtenido = mediaWasm(...valores);

    return (
      Number.isFinite(obtenido) &&
      Math.abs(obtenido - esperado) <= 1e-10
    );
  });
}

export async function cargarMotorPotencia(): Promise<MotorPotencia> {
  const inicio = performance.now();

  try {
    const url = `${import.meta.env.BASE_URL}potencia.wasm`;
    const { instance } = await WebAssembly.instantiateStreaming(
      fetch(url),
      {},
    );

    const exportacion = instance.exports.media;

    if (typeof exportacion !== "function") {
      throw new Error("El módulo WASM no exporta la función media.");
    }

    const mediaWasm = exportacion as FuncionMedia;

    if (!comprobarParidad(mediaWasm)) {
      throw new Error("La función WASM no coincide con el cálculo JavaScript.");
    }

    return {
      media: mediaWasm,
      nombre: "WebAssembly",
      tiempoCargaMs: performance.now() - inicio,
    };
  } catch (error) {
    return {
      media: calcularMediaJavaScript,
      nombre: "JavaScript (respaldo)",
      tiempoCargaMs: performance.now() - inicio,
      error:
        error instanceof Error
          ? error.message
          : "No fue posible cargar WebAssembly.",
    };
  }
}
