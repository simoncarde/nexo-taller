
type AccionAgregar =
    | { tipo: "agregar"; id: number }
    | { type: "AGREGAR"; id: number };

type AccionRetirar =
    | { tipo: "retirar"; id: number }
    | { type: "RETIRAR"; id: number };

type AccionVaciar =
    | { tipo: "vaciar" }
    | { type: "VACIAR" };

export type AccionEquipo =
    | AccionAgregar
    | AccionRetirar
    | AccionVaciar;

export const equipoReducer = (
    estado: number[],
    accion: AccionEquipo
): number[] => {
    if ("tipo" in accion) {
        switch (accion.tipo) {
            case "agregar":
                if (estado.includes(accion.id) || estado.length >= 4) {
                    return estado;
                }
                return [...estado, accion.id];

            case "retirar":
                return estado.filter((id) => id !== accion.id);

            case "vaciar":
                return [];
        }
    }

    switch (accion.type) {
        case "AGREGAR":
            if (estado.includes(accion.id) || estado.length >= 4) {
                return estado;
            }
            return [...estado, accion.id];

        case "RETIRAR":
            return estado.filter((id) => id !== accion.id);

        case "VACIAR":
            return [];
    }
};

export const reducerEquipo = equipoReducer;
