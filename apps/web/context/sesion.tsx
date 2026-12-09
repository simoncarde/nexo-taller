"use client";

import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
    type ReactNode,
} from "react";

export type Usuario = {
    id: number;
    usuario: string;
    rol: "operador" | "coordinador";
};

export type Sesion = {
    token: string;
    expiraEn: string;
    usuario: Usuario;
};

type ValorSesion = {
    sesion: Sesion | null;
    guardarSesion: (sesion: Sesion) => void;
    limpiarSesion: () => void;
};

const SesionContext = createContext<ValorSesion | null>(null);

export function SesionProveedor({ children }: { children: ReactNode }) {
    const [sesion, setSesion] = useState<Sesion | null>(null);

    const guardarSesion = useCallback((nuevaSesion: Sesion) => {
        setSesion(nuevaSesion);
    }, []);

    const limpiarSesion = useCallback(() => {
        setSesion(null);
    }, []);

    const valor = useMemo(
        () => ({ sesion, guardarSesion, limpiarSesion }),
        [sesion, guardarSesion, limpiarSesion]
    );

    return (
        <SesionContext.Provider value={valor}>
            {children}
        </SesionContext.Provider>
    );
}

export function useSesion() {
    const contexto = useContext(SesionContext);

    if (!contexto) {
        throw new Error(
            "useSesion debe utilizarse dentro de SesionProveedor."
        );
    }

    return contexto;
}
