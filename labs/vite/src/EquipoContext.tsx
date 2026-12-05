
import {
    createContext,
    useContext,
    useReducer,
    useState,
    type ReactNode,
} from "react";

import type { Heroe } from "../../../packages/dominio/tipos";
import { equipoReducer } from "../../../packages/dominio/equipoReducer";

type AccionContexto =
    | { type: "RECLUTAR"; heroe: Heroe }
    | { type: "RETIRAR"; id: number }
    | { type: "VACIAR" };

type EquipoContexto = {
    equipo: Heroe[];
    dispatch: (accion: AccionContexto) => void;
};

const EquipoContext = createContext<EquipoContexto | undefined>(undefined);

export function EquipoProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [ids, dispatchIds] = useReducer(equipoReducer, []);

    const [heroesRegistrados, setHeroesRegistrados] = useState<
        Record<number, Heroe>
    >({});

    const dispatch = (accion: AccionContexto) => {
        switch (accion.type) {
            case "RECLUTAR":
                setHeroesRegistrados((actuales) => ({
                    ...actuales,
                    [accion.heroe.id]: accion.heroe,
                }));

                dispatchIds({
                    tipo: "AGREGAR",
                    id: accion.heroe.id,
                });
                break;

            case "RETIRAR":
                dispatchIds({
                    tipo: "RETIRAR",
                    id: accion.id,
                });
                break;

            case "VACIAR":
                dispatchIds({
                    tipo: "VACIAR",
                });

                setHeroesRegistrados({});
                break;
        }
    };

    const equipo = ids
        .map((id) => heroesRegistrados[id])
        .filter((heroe): heroe is Heroe => heroe !== undefined);

    return (
        <EquipoContext.Provider value={{ equipo, dispatch }}>
            {children}
        </EquipoContext.Provider>
    );
}

export function useEquipo() {
    const contexto = useContext(EquipoContext);

    if (!contexto) {
        throw new Error(
            "useEquipo debe utilizarse dentro de EquipoProvider"
        );
    }

    return contexto;
}
