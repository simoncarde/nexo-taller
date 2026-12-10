"use client";

import { useEffect, type ReactNode } from "react";
import { SesionProveedor, useSesion } from "../context/sesion";
import { EquipoProveedor } from "../context/equipo";
import { obtenerUsuarioActual } from "../lib/autenticacion";

function RevalidarSesion({ children }: { children: ReactNode }) {
  const { sesion, actualizarUsuario, limpiarSesion, cargandoSesion } = useSesion();

  useEffect(() => {
    if (cargandoSesion || !sesion?.token) return;
    let activa = true;

    obtenerUsuarioActual(sesion.token)
      .then((usuario) => {
        if (activa) actualizarUsuario(usuario);
      })
      .catch(() => {
        if (activa) limpiarSesion();
      });

    return () => {
      activa = false;
    };
  }, [cargandoSesion, sesion?.token, actualizarUsuario, limpiarSesion]);

  return <>{children}</>;
}

export function Proveedores({ children }: { children: ReactNode }) {
  return (
    <SesionProveedor>
      <EquipoProveedor>
        <RevalidarSesion>{children}</RevalidarSesion>
      </EquipoProveedor>
    </SesionProveedor>
  );
}
