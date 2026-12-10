export function rutaHeroe(id: number): string {
    if (!Number.isInteger(id) || id <= 0) {
        throw new Error("El ID debe ser un entero positivo.");
    }

    return `/heroes/${id}`;
}