import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";
import "./esqueleto.css";

import "../../../packages/estilos/primitivos.css";
import "../../../packages/estilos/escalas.css";
import "../../../packages/estilos/semanticos.css";
import "../../../packages/estilos/base.css";

import { Cabecera } from "../components/Cabecera";
import { Proveedores } from "../components/Proveedores";

export const metadata: Metadata = {
  title: "NEXO · Central de héroes",
  description: "Forma tu escuadrón y asígnalo a una misión.",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <Proveedores>
          <Cabecera />
          {children}
        </Proveedores>

        <footer className="pie-app">
          NEXO · Reto 04 · Frontend Universidad de Caldas
        </footer>
      </body>
    </html>
  );
}
