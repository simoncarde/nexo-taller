import { rutaHeroe } from "./rutasHeroes";

type HeroeEnlace = {
    id: number;
    nombre: string;
};

export function EnlaceHeroe({
    heroe,
    }: {
    heroe: HeroeEnlace;
    }) {
    return (
        <a href={rutaHeroe(heroe.id)}>
        {heroe.nombre}
        </a>
    );
}
