export async function cargarCatalogoServidor(
    api: string
    ): Promise<unknown> {
    const base = api.replace(/\/+$/, "");

    const respuesta = await fetch(`${base}/catalogo`, {
        cache: "no-store",
    });

    if (!respuesta.ok) {
        const error = new Error(
        `Error HTTP ${respuesta.status}`
        ) as Error & { status: number };

        error.status = respuesta.status;
        throw error;
    }

    return respuesta.json();
}
