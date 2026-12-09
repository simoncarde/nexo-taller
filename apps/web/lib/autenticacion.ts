
import { API } from "@/lib/operaciones";
import type { Sesion, Usuario } from "@/context/sesion";

export type Credenciales = {
    usuario: string;
    clave: string;
};

async function procesarRespuesta<T>(
    respuesta: Response
): Promise<T | undefined> {
    if (!respuesta.ok) {
        let mensaje = "Ocurrió un error en la petición.";

        try {
            const datos = await respuesta.json();

            mensaje =
                datos?.error?.mensaje ??
                datos?.error?.message ??
                datos?.mensaje ??
                datos?.message ??
                (typeof datos?.error === "string"
                    ? datos.error
                    : undefined) ??
                mensaje;
        } catch {
            // Se conserva el mensaje predeterminado.
        }

        const error = new Error(mensaje) as Error & {
            status: number;
            mensaje: string;
        };

        error.status = respuesta.status;
        error.mensaje = mensaje;

        throw error;
    }

    if (respuesta.status === 204) {
        return undefined;
    }

    return (await respuesta.json()) as T;
}

export async function registrarUsuario(
    datos: Credenciales
): Promise<Sesion> {
    const respuesta = await fetch(`${API}/auth/registro`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(datos),
    });

    return (await procesarRespuesta<Sesion>(respuesta)) as Sesion;
}

export async function iniciarSesion(
    datos: Credenciales
): Promise<Sesion> {
    const respuesta = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(datos),
    });

    return (await procesarRespuesta<Sesion>(respuesta)) as Sesion;
}

export async function obtenerUsuarioActual(
    token: string
): Promise<Usuario> {
    const respuesta = await fetch(`${API}/auth/me`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    return (await procesarRespuesta<Usuario>(respuesta)) as Usuario;
}

export async function cerrarSesion(
    token: string
): Promise<void> {
    const respuesta = await fetch(`${API}/auth/logout`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    await procesarRespuesta<void>(respuesta);
}
