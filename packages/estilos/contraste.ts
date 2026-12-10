function convertirCanal(canal: number): number {
    const c = canal / 255;

    if (c <= 0.04045) {
        return c / 12.92;
    }
    return ((c + 0.055) / 1.055) ** 2.4;
}

export function luminancia(hex: string): number {
    if (typeof hex !== "string" || !/^#[0-9a-fA-F]{6}$/.test(hex)) {
        throw new Error("Color inválido. Usa el formato #rrggbb");
    }

    const rojo = parseInt(hex.slice(1, 3), 16);
    const verde = parseInt(hex.slice(3, 5), 16);
    const azul = parseInt(hex.slice(5, 7), 16);
    const R = convertirCanal(rojo);
    const G = convertirCanal(verde);
    const B = convertirCanal(azul);

    return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

export function contraste(a: string, b: string): number {
    const L1 = luminancia(a);
    const L2 = luminancia(b);
    const mayor = Math.max(L1, L2);
    const menor = Math.min(L1, L2);
    const resultado = (mayor + 0.05) / (menor + 0.05);

    return Math.round(resultado * 100) / 100;
}

export function cumpleAA(
    texto: string,
    fondo: string,
    grande = false
    ): boolean {
    const razon = contraste(texto, fondo);
    const minimo = grande ? 3 : 4.5;

    return razon >= minimo;
}