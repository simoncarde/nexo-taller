
async function comprobarPublicacion(frontend, api) {
  const normalizarUrl = (url) => url.replace(/\/+$/, "");

  const consultar = async (url) => {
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

const [frontend, api] = process.argv.slice(2);

if (!frontend || !api) {
  console.error(
    "Uso: npm run check:publication -- <URL_FRONTEND> <URL_API>"
  );
  process.exitCode = 2;
} else {
  const resultado = await comprobarPublicacion(frontend, api);

  console.log(JSON.stringify(resultado, null, 2));

  if (!resultado.lista) {
    process.exitCode = 1;
  }
}
