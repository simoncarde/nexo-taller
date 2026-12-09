import { useCallback, useEffect, useRef, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { CatalogoSchema } from "../../../packages/dominio/esquemas";
import { crearCacheCatalogo } from "../../../apps/web/lib/cacheCatalogo";

type MetricasCatalogo = {
  peticiones: number;
  tiempoUltimaPeticionMs: number | null;
  origen: "red" | "caché" | "sin datos";
};

let peticionesCatalogo = 0;
let tiempoUltimaPeticionMs: number | null = null;

async function cargarHeroes(): Promise<Heroe[]> {
  const url =
    (import.meta.env.VITE_API_URL ||
      "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") +
    "/catalogo";

  peticionesCatalogo += 1;
  const inicio = performance.now();

  try {
    const respuesta = await fetch(url);

    if (!respuesta.ok) {
      throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    const datos: unknown = await respuesta.json();
    const resultado = CatalogoSchema.safeParse(datos);

    if (!resultado.success) {
      throw new Error("El catálogo recibido tiene datos inválidos");
    }

    return resultado.data.heroes;
  } finally {
    tiempoUltimaPeticionMs = performance.now() - inicio;
  }
}

// La caché se comparte entre todos los consumidores del catálogo.
const cacheCatalogo = crearCacheCatalogo(cargarHeroes);

export function useCatalogo() {
  const [estado, setEstado] = useState<EstadoCarga<Heroe[]>>({
    estado: "cargando",
  });

  const [intento, setIntento] = useState(0);
  const versionCarga = useRef(0);

  const [metricas, setMetricas] = useState<MetricasCatalogo>({
    peticiones: peticionesCatalogo,
    tiempoUltimaPeticionMs,
    origen: "sin datos",
  });

  // Carga el catálogo utilizando la caché.
  useEffect(() => {
    let activa = true;
    const version = ++versionCarga.current;
    const peticionesAntes = peticionesCatalogo;

    async function cargar() {
      try {
        const heroes = await cacheCatalogo.obtener();

        if (!activa || version !== versionCarga.current) return;

        setEstado({
          estado: "listo",
          datos: heroes,
        });

        setMetricas({
          peticiones: peticionesCatalogo,
          tiempoUltimaPeticionMs,
          origen: peticionesCatalogo === peticionesAntes ? "caché" : "red",
        });
      } catch (error: unknown) {
        if (!activa || version !== versionCarga.current) return;

        setEstado({
          estado: "error",
          mensaje:
            error instanceof Error
              ? error.message
              : "Error desconocido",
        });

        setMetricas({
          peticiones: peticionesCatalogo,
          tiempoUltimaPeticionMs,
          origen: "red",
        });
      }
    }

    void cargar();

    return () => {
      activa = false;
      versionCarga.current += 1;
    };
  }, [intento]);

  // Invalida la caché y provoca una nueva carga.
  const actualizar = useCallback(() => {
    cacheCatalogo.invalidar();
    setEstado({ estado: "cargando" });
    setIntento((actual) => actual + 1);
  }, []);

  const reintentar = actualizar;

  return {
    estado,
    reintentar,
    actualizar,
    metricas,
  };
}
