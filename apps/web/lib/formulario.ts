import { z } from "zod";

export const equipoSchema = z.object({
    nombre: z
        .string()
        .trim()
        .min(3, "El nombre debe tener al menos 3 caracteres.")
        .max(60, "El nombre no puede superar los 60 caracteres."),

    integrantes: z
        .array(
            z
                .number()
                .int("Cada ID debe ser un número entero.")
                .positive("Cada ID debe ser positivo.")
        )
        .min(2, "El equipo debe tener al menos 2 integrantes.")
        .max(4, "El equipo no puede tener más de 4 integrantes.")
        .refine(
            (integrantes) =>
                new Set(integrantes).size === integrantes.length,
            "No se permiten integrantes repetidos."
        ),
});

export type EquipoFormulario = z.infer<typeof equipoSchema>;

export function leerFormulario(form: FormData) {
    const nombre = form.get("nombre");

    const integrantes = form
        .getAll("integrantes")
        .map((id) => Number(String(id).trim()));

    const datos = {
        nombre: typeof nombre === "string" ? nombre : "",
        integrantes,
    };

    return equipoSchema.safeParse(datos);
}
