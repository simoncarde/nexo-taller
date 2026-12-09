
export async function comprobarPublicacion(
  frontend: string,
  api: string
): Promise<{
  lista: boolean;
  frontend: number | null;
  api: number | null;
}> {
  const normalizarUrl = (url: string): string =>
    url.replace(/\/+$/, "");

  const consultar = async (url: string): Promise<number | null> => {
    try {
      const respuesta = await fetch(url, {
        method: "GET",
      });

      return respuesta.status;
    } catch {
      return null;
    }
  };

  const urlFrontend = `${normalizarUrl(frontend)}/catalogo`;
  const urlApi = `${normalizarUrl(api)}/salud`;

  const [statusFrontend, statusApi] = await Promise.all([
    consultar(urlFrontend),
    consultar(urlApi),
  ]);

  return {
    lista: statusFrontend === 200 && statusApi === 200,
    frontend: statusFrontend,
    api: statusApi,
  };
}
