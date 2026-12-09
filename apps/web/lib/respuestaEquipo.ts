export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

export function esEquipo(valor: unknown): valor is Equipo {
  if (
    typeof valor !== "object" ||
    valor === null ||
    Array.isArray(valor)
  ) {
    return false;
  }

  if (
    !("id" in valor) ||
    !("usuarioId" in valor) ||
    !("nombre" in valor) ||
    !("integrantes" in valor) ||
    !("coste" in valor) ||
    !("potencia" in valor) ||
    !("roles" in valor)
  ) {
    return false;
  }

  return (
    typeof valor.id === "number" &&
    Number.isInteger(valor.id) &&
    valor.id > 0 &&
    typeof valor.usuarioId === "number" &&
    Number.isInteger(valor.usuarioId) &&
    valor.usuarioId > 0 &&
    typeof valor.nombre === "string" &&
    Array.isArray(valor.integrantes) &&
    valor.integrantes.every(
      (integrante: unknown) =>
        typeof integrante === "number" &&
        Number.isInteger(integrante) &&
        integrante > 0
    ) &&
    typeof valor.coste === "number" &&
    Number.isFinite(valor.coste) &&
    valor.coste >= 0 &&
    typeof valor.potencia === "number" &&
    Number.isFinite(valor.potencia) &&
    valor.potencia >= 0 &&
    Array.isArray(valor.roles) &&
    valor.roles.every((rol: unknown) => typeof rol === "string")
  );
}

export function interpretarEquipo(
  valor: unknown
): { ok: true; equipo: Equipo } | { ok: false; error: string } {
  if (!esEquipo(valor)) {
    return { ok: false, error: "Respuesta inválida" };
  }

  return { ok: true, equipo: valor };
}
