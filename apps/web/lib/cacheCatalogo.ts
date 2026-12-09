export function crearCacheCatalogo<T>(
  cargar: () => Promise<T>,
): {
  obtener: () => Promise<T>;
  invalidar: () => void;
} {
  let cache: Promise<T> | undefined;

  function obtener(): Promise<T> {
    if (cache) {
      return cache;
    }

    const solicitud = Promise.resolve().then(cargar);
    cache = solicitud;

    void solicitud.catch(() => {
      // Una petición antigua no puede borrar una caché más reciente.
      if (cache === solicitud) {
        cache = undefined;
      }
    });

    return solicitud;
  }

  function invalidar(): void {
    cache = undefined;
  }

  return { obtener, invalidar };
}
