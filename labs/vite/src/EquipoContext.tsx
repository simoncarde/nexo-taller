import {
    createContext,
    useContext,
    useReducer,
    type ReactNode,
    type Dispatch,
} from "react";

import type { Heroe } from "../../../packages/dominio/tipos";
import { reclutarHeroe } from "../../../packages/dominio/reclutar";

type AccionEquipo =
    | { type: "RECLUTAR"; heroe: Heroe}
    | { type: "VACIAR" };

type EquipoContexto = {
    equipo: Heroe[];
    dispatch: Dispatch<AccionEquipo>;
};

const EquipoContext = createContext<EquipoContexto | undefined>(
    undefined
);

export function equipoReducer(
    estado: Heroe[],
    accion: AccionEquipo
): Heroe[] {
    switch (accion.type) {
        case "RECLUTAR":
            return reclutarHeroe(estado, accion.heroe);
        case "VACIAR":
            return [];
        default:
            return estado;
    }
}

export function EquipoProvider({ children, }: { children: ReactNode; }) {
    const [equipo, dispatch] = useReducer(equipoReducer, []);
    return (
        <EquipoContext.Provider value={{ equipo, dispatch }}>
            { children }
        </EquipoContext.Provider>
    );
}

export function useEquipo() {
    const contexto = useContext(EquipoContext);

    if(!contexto) {
        throw new Error("useEquipo debe utilizarse dentro de EquipoProvider");
    }

    return contexto;
}