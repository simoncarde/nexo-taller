"use client";

type Props = {
    error: Error & { digest?: string };
    reset: () => void;
};

export default function ErrorPage({ error, reset }: Props) {
    return (
        <main className="pagina" role="alert">
        <h1>Algo salió mal</h1>
        <p>{error.message || "No pudimos cargar esta sección."}</p>
        <button type="button" onClick={reset}>
            Intentar nuevamente
        </button>
        </main>
    );
}