import Link from "next/link";

export default function NotFound() {
    return (
        <main className="pagina">
        <h1>Héroe no encontrado</h1>
        <p>El recurso que buscas no existe o no está disponible.</p>
        <Link href="/catalogo">Volver al catálogo</Link>
        </main>
    );
}