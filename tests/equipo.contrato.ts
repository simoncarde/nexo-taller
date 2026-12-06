export function probarReducer(
  reducer: (estado: number[], accion: { tipo: string; id?: number }) => number[]
): boolean {
  const iguales = (a: unknown, b: number[]) =>
    Array.isArray(a) && a.length === b.length && a.every((v, i) => v === b[i]);

  try {
    const tipoAnadir = "a\u00f1adir";

    const origAnadir = [1, 2];
    const copiaAnadir = [...origAnadir];
    const resAnadir = reducer(origAnadir, { tipo: tipoAnadir, id: 3 });
    if (!iguales(origAnadir, copiaAnadir) || !iguales(resAnadir, [1, 2, 3])) {
      return false;
    }

    const origDup = [1, 2];
    const resDup = reducer(origDup, { tipo: tipoAnadir, id: 2 });
    if (!iguales(origDup, [1, 2]) || !iguales(resDup, [1, 2])) {
      return false;
    }

    const origMax = [1, 2, 3, 4];
    const resMax = reducer(origMax, { tipo: tipoAnadir, id: 5 });
    if (!iguales(origMax, [1, 2, 3, 4]) || !iguales(resMax, [1, 2, 3, 4])) {
      return false;
    }

    const origRetirar = [1, 2, 3];
    const copiaRetirar = [...origRetirar];
    const resRetirar = reducer(origRetirar, { tipo: "retirar", id: 2 });
    if (!iguales(origRetirar, copiaRetirar) || !iguales(resRetirar, [1, 3])) {
      return false;
    }

    const origVaciar = [1, 2];
    const copiaVaciar = [...origVaciar];
    const resVaciar = reducer(origVaciar, { tipo: "vaciar" });
    if (!iguales(origVaciar, copiaVaciar) || !iguales(resVaciar, [])) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}
