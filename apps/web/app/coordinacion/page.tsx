"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSesion } from "../../context/sesion";
import { API_NEXO } from "../../lib/config";

type Lugar = { id: number; nombre: string };

type DatosCatalogo = {
  lugares?: Lugar[];
};

function esCatalogo(valor: unknown): valor is DatosCatalogo {
  return (
    typeof valor === "object" &&
    valor !== null &&
    "lugares" in valor &&
    Array.isArray(valor.lugares) &&
    valor.lugares.every(
      (lugar) =>
        typeof lugar === "object" &&
        lugar !== null &&
        "id" in lugar &&
        typeof lugar.id === "number" &&
        "nombre" in lugar &&
        typeof lugar.nombre === "string"
    )
  );
}

export default function Coordinacion() {
  const router = useRouter();
  const { sesion, cargandoSesion } = useSesion();
  const [lugares, setLugares] = useState<Lugar[]>([]);
  const [nombre, setNombre] = useState("");
  const [lugarId, setLugarId] = useState("");
  const [presupuesto, setPresupuesto] = useState("100");
  const [objetivo, setObjetivo] = useState("100");
  const [rolesTexto, setRolesTexto] = useState("");
  const [cargandoLugares, setCargandoLugares] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");

  const esCoordinador = sesion?.usuario.rol === "coordinador";
  const roles = useMemo(
    () => rolesTexto.split(",").map((rol) => rol.trim()).filter(Boolean),
    [rolesTexto]
  );

  useEffect(() => {
    if (cargandoSesion) return;
    if (!sesion) {
      router.replace("/ingresar");
      return;
    }
    if (sesion.usuario.rol !== "coordinador") return;

    let activa = true;
    fetch(`${API_NEXO}/catalogo`, { cache: "no-store" })
      .then(async (respuesta) => {
        if (!respuesta.ok) throw new Error(`No se pudieron cargar los lugares (${respuesta.status}).`);
        const datos: unknown = await respuesta.json();
        if (!esCatalogo(datos)) throw new Error("La API devolvió un catálogo sin lugares válidos.");
        if (activa) {
          setLugares(datos.lugares ?? []);
          if (datos.lugares?.[0]) setLugarId(String(datos.lugares[0].id));
        }
      })
      .catch((fallo: unknown) => {
        if (activa) setError(fallo instanceof Error ? fallo.message : "No fue posible cargar los lugares.");
      })
      .finally(() => {
        if (activa) setCargandoLugares(false);
      });

    return () => {
      activa = false;
    };
  }, [cargandoSesion, sesion, router]);

  async function publicarMision(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError("");
    setExito("");

    const presupuestoNumero = Number(presupuesto);
    const objetivoNumero = Number(objetivo);
    const rolesUnicos = [...new Set(roles)];

    if (nombre.trim().length < 3) {
      setError("El nombre debe tener al menos 3 caracteres.");
      return;
    }
    if (!lugarId) {
      setError("Selecciona un lugar para la misión.");
      return;
    }
    if (!Number.isInteger(presupuestoNumero) || presupuestoNumero < 1 || presupuestoNumero > 1000) {
      setError("El presupuesto debe ser un número entero entre 1 y 1000.");
      return;
    }
    if (!Number.isInteger(objetivoNumero) || objetivoNumero < 1 || objetivoNumero > 400) {
      setError("El objetivo debe ser un número entero entre 1 y 400.");
      return;
    }
    if (roles.length !== rolesUnicos.length) {
      setError("No puedes repetir roles requeridos.");
      return;
    }

    setEnviando(true);
    try {
      const respuesta = await fetch(`${API_NEXO}/misiones`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sesion?.token ?? ""}`,
        },
        body: JSON.stringify({
          nombre: nombre.trim(),
          lugarId: Number(lugarId),
          presupuesto: presupuestoNumero,
          objetivo: objetivoNumero,
          rolesRequeridos: rolesUnicos,
        }),
      });

      const datos: unknown = await respuesta.json().catch(() => null);
      if (!respuesta.ok) {
        const objeto = typeof datos === "object" && datos !== null ? datos as Record<string, unknown> : {};
        const mensajeApi =
          typeof objeto.message === "string" ? objeto.message :
          typeof objeto.mensaje === "string" ? objeto.mensaje :
          typeof objeto.error === "string" ? objeto.error :
          respuesta.status === 403 ? "Acceso denegado. Tu cuenta no tiene permisos para publicar misiones." :
          `No fue posible publicar la misión (HTTP ${respuesta.status}).`;
        throw Object.assign(new Error(mensajeApi), { status: respuesta.status });
      }

      setExito("Misión publicada correctamente.");
      setNombre("");
      setRolesTexto("");
      setPresupuesto("100");
      setObjetivo("100");
    } catch (fallo) {
      const problema = fallo as Error & { status?: number };
      setError(problema.status === 403
        ? "Acceso denegado. Solo una cuenta coordinadora puede publicar misiones."
        : problema.message || "No fue posible publicar la misión.");
    } finally {
      setEnviando(false);
    }
  }

  if (cargandoSesion || (sesion && esCoordinador && cargandoLugares)) {
    return <main className="pagina"><p className="kicker">NEXO / COORDINACIÓN</p><h1>Verificando acceso…</h1></main>;
  }

  if (!sesion) {
    return <main className="pagina"><h1>Inicia sesión para continuar</h1><Link href="/ingresar">Ir a ingresar</Link></main>;
  }

  if (!esCoordinador) {
    return (
      <main className="pagina">
        <p className="kicker">Acceso restringido</p>
        <h1>Acceso denegado</h1>
        <p>Tu cuenta tiene el rol Operador. La publicación de misiones está reservada para Coordinación.</p>
        <Link href="/">Volver a la campaña</Link>
      </main>
    );
  }

  return (
    <main className="pagina">
      <p className="kicker">Vista de coordinación · {sesion.usuario.usuario}</p>
      <h1>Publicar misión</h1>
      <p>Cuenta activa: <strong>Coordinador</strong>. Completa los datos para publicar una nueva misión.</p>

      <form onSubmit={publicarMision} className="formulario-coordinacion">
        <label htmlFor="nombre-mision">Nombre de la misión</label>
        <input id="nombre-mision" value={nombre} onChange={(e) => setNombre(e.target.value)} required minLength={3} maxLength={80} />

        <label htmlFor="lugar-mision">Lugar</label>
        <select id="lugar-mision" value={lugarId} onChange={(e) => setLugarId(e.target.value)} required>
          <option value="">Selecciona un lugar</option>
          {lugares.map((lugar) => <option key={lugar.id} value={lugar.id}>{lugar.nombre}</option>)}
        </select>

        <label htmlFor="presupuesto-mision">Presupuesto (1 a 1000)</label>
        <input id="presupuesto-mision" type="number" min="1" max="1000" step="1" value={presupuesto} onChange={(e) => setPresupuesto(e.target.value)} required />

        <label htmlFor="objetivo-mision">Objetivo / potencia mínima (1 a 400)</label>
        <input id="objetivo-mision" type="number" min="1" max="400" step="1" value={objetivo} onChange={(e) => setObjetivo(e.target.value)} required />

        <label htmlFor="roles-mision">Roles requeridos</label>
        <input id="roles-mision" value={rolesTexto} onChange={(e) => setRolesTexto(e.target.value)} placeholder="Ej. fuerza, estrategia, velocidad" />
        <small>Escribe los roles separados por comas, sin repetirlos.</small>

        {error && <p role="alert" className="mensaje-error">{error}</p>}
        {exito && <p role="status" className="mensaje-exito">{exito}</p>}

        <button type="submit" className="boton-primario" disabled={enviando || !lugares.length}>
          {enviando ? "Publicando…" : "Publicar misión"}
        </button>
      </form>
    </main>
  );
}
