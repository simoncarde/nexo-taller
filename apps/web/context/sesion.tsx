"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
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
    cargandoSesion: boolean;
    guardarSesion: (sesion: Sesion) => void;
    actualizarUsuario: (usuario: Usuario) => void;
    limpiarSesion: () => void;
};

const CLAVE_SESION = "nexo.sesion";

const SesionContext = createContext<ValorSesion | null>(null);

export function SesionProveedor({
    children,
}: {
    children: ReactNode;
}) {
    const [sesion, setSesion] = useState<Sesion | null>(null);
    const [cargandoSesion, setCargandoSesion] = useState(true);

    useEffect(() => {
        const temporizador = window.setTimeout(() => {
            try {
                const guardada = window.localStorage.getItem(CLAVE_SESION);

                if (guardada) {
                    const candidata: unknown = JSON.parse(guardada);

                    if (
                        typeof candidata === "object" &&
                        candidata !== null &&
                        "token" in candidata &&
                        typeof candidata.token === "string" &&
                        "usuario" in candidata
                    ) {
                        setSesion(candidata as Sesion);
                    }
                }
            } catch {
                window.localStorage.removeItem(CLAVE_SESION);
            } finally {
                setCargandoSesion(false);
            }
        }, 0);

        return () => window.clearTimeout(temporizador);
    }, []);

    const guardarSesion = useCallback((nuevaSesion: Sesion) => {
        setSesion(nuevaSesion);

        window.localStorage.setItem(
            CLAVE_SESION,
            JSON.stringify(nuevaSesion)
        );
    }, []);

    const actualizarUsuario = useCallback((usuario: Usuario) => {
        setSesion((actual) => {
            if (!actual) return actual;

            const actualizada = {
                ...actual,
                usuario,
            };

            window.localStorage.setItem(
                CLAVE_SESION,
                JSON.stringify(actualizada)
            );

            return actualizada;
        });
    }, []);

    const limpiarSesion = useCallback(() => {
        setSesion(null);
        window.localStorage.removeItem(CLAVE_SESION);
    }, []);

    const valor = useMemo(
        () => ({
            sesion,
            cargandoSesion,
            guardarSesion,
            actualizarUsuario,
            limpiarSesion,
        }),
        [
            sesion,
            cargandoSesion,
            guardarSesion,
            actualizarUsuario,
            limpiarSesion,
        ]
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
