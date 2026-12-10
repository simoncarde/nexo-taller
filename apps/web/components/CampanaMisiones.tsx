import type { LugarCatalogo, MisionCatalogo } from "../lib/catalogoServidor";
import { TarjetaMision } from "./TarjetaMision";

export function ResumenCampana({ agentes, misiones }: { agentes: number; misiones: number }) {
  return <>{agentes} {agentes === 1 ? "agente" : "agentes"} · {misiones} {misiones === 1 ? "misión" : "misiones"}</>;
}

export function CampanaMisiones({ misiones, lugares, grillaClassName, vacioClassName }: {
  misiones: MisionCatalogo[]; lugares: LugarCatalogo[]; grillaClassName: string; vacioClassName: string;
}) {
  if (misiones.length === 0) return <p className={vacioClassName}>La API no tiene misiones disponibles por ahora.</p>;
  return <ul className={grillaClassName}>{misiones.map((mision) => (
    <TarjetaMision key={mision.id} mision={mision} lugar={lugares.find((lugar) => lugar.id === mision.lugarId)} />
  ))}</ul>;
}
