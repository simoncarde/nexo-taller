
export type AccionEquipo =
    | { type: "AGREGAR"; id: number }
    | { type: "RETIRAR"; id: number }
    | { type: "VACIAR" };

export const equipoReducer = (
    estado: number[],
    accion: AccionEquipo
    ): number[] => {
    switch (accion.type) {
        case "AGREGAR": {
        if (estado.includes(accion.id) || estado.length >= 4) {
            return estado;
        }

        return [...estado, accion.id];
        }

        case "RETIRAR":
        return estado.filter((id) => id !== accion.id);

        case "VACIAR":
        return [];

        default:
        return estado;
    }
};

export const reducerEquipo = equipoReducer;
