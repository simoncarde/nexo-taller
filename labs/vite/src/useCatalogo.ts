import { act, useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { CatalogoSchema } from "../../../packages/dominio/esquemas";
import { cargarJson } from "../../../packages/dominio/cargar";

export function useCatalogo() {
    const [estado, setEstado] = useState<EstadoCarga<Heroe[]>>({
        estado: "cargando",
    });
    const [intento, setIntento] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function cargarHeroes() {
            setEstado({ estado: "cargando"});

            try {
                const url = (import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") +"/catalogo";
                const datos: unknown = await cargarJson(url, controller.signal);
                const resultado = CatalogoSchema.safeParse(datos);

                if(!resultado.success){
                    throw new Error("El catálogo recibido tiene datos inválidos");
                }

                setEstado({
                    estado: "listo",
                    datos: resultado.data.heroes,
                });
            } catch (error) {
                if (controller.signal.aborted) return;

                setEstado({
                    estado: "error",
                    mensaje: error instanceof Error ? error.message : "Error desconocido",
                });
            }
        }
        cargarHeroes();

        return () => {
            controller.abort();
        };
    }, [intento]);
    const reintentar = () => {
        setIntento((actual) => actual + 1);
    };

    return {
        estado,
        reintentar,
    };
}