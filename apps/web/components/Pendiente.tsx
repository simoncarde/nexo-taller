import type { ReactNode } from "react";
import styles from "./Pendiente.module.css";

type Props = {
  pasos: number[];
  titulo: string;
  children: ReactNode;
};

// Marca una parte de la app que todavía no está construida.
// Cuando termines esa parte, elimina el componente Pendiente.
export function Pendiente({ pasos, titulo, children }: Props) {
  return (
    <div className={styles.aviso} role="note">
      <strong className={styles.titulo}>
        {pasos.length === 1 ? "Paso" : "Pasos"} {pasos.join(", ")} · {titulo}
      </strong>

      <p className={styles.contenido}>{children}</p>
    </div>
  );
}
