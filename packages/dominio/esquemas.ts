import { z } from "zod";

export const HeroeSchema = z.object({
    id: z.number(),
    nombre: z.string(),
    rol: z.string(),
    coste: z.number(),
    fuerza: z.number(),
    inteligencia: z.number(),
    velocidad: z.number(),
    arte: z.object({
        retrato: z.string(),
        columna: z.number(),
        fila: z.number(),
        columnas: z.number(),
        filas: z.number(),
    }).optional(),
});

export const CatalogoSchema = z.object({
    heroes: z.array(HeroeSchema),
});