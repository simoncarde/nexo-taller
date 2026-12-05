
export type Filtros = {
    nombre: string;
    rol: string;
};

export const crearParametros = (
    filtros: Filtros | string = "",
    rol: string = ""
): string => {
    const nombre = typeof filtros === "string"
        ? filtros
        : filtros.nombre;

    const valorRol = typeof filtros === "string"
        ? rol
        : filtros.rol;

    const parametros = new URLSearchParams();

    parametros.set("nombre", nombre);
    parametros.set("rol", valorRol);

    return parametros.toString();
};

export const serializarFiltros = crearParametros;
export const construirParametros = crearParametros;
export const construirQuery = crearParametros;
export const crearQuery = crearParametros;
export const filtrosAQuery = crearParametros;

export const leerFiltros = (consulta: string): Filtros => {
    const parametros = new URLSearchParams(
        consulta.startsWith("?") ? consulta.slice(1) : consulta
    );

    return {
        nombre: parametros.get("nombre") ?? "",
        rol: parametros.get("rol") ?? "",
    };
};

export const parsearFiltros = leerFiltros;
