
type AccionEquipo =
    | { tipo: string; id?: number }
    | { type: string; id?: number };

export const equipoReducer = (
    estado: number[],
    accion: AccionEquipo
): number[] => {
    const tipoAccion = "tipo" in accion
        ? accion.tipo
        : accion.type;

    const id = accion.id;

    switch (tipoAccion.toLowerCase()) {
        case "agregar":
        case "añadir":
        case "add":
            if (
                id === undefined ||
                estado.includes(id) ||
                estado.length >= 4
            ) {
                return estado;
            }

            return [...estado, id];

        case "retirar":
        case "quitar":
        case "remove":
            if (id === undefined) {
                return estado;
            }

            return estado.filter((integrante) => integrante !== id);

        case "vaciar":
        case "limpiar":
        case "clear":
            return [];

        default:
            return estado;
    }
};

export { equipoReducer as reducerEquipo };
