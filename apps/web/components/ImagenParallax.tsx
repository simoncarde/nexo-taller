
"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

interface ImagenParallaxProps {
  src: string;
  alt?: string;
  className?: string;
  velocidad?: number;
}

export function ImagenParallax({
  src,
  alt = "",
  className,
  velocidad = 0.12,
}: ImagenParallaxProps) {
  const contenedorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const elemento = contenedorRef.current;

    if (!elemento) return;

    const movimientoReducido = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    if (movimientoReducido.matches) return;

    let frame = 0;

    const actualizar = () => {
      cancelAnimationFrame(frame);

      frame = requestAnimationFrame(() => {
        const rect = elemento.getBoundingClientRect();

        const desplazamiento =
          (window.innerHeight / 2 - (rect.top + rect.height / 2)) *
          velocidad;

        elemento.style.transform = `translate3d(0, ${desplazamiento}px, 0)`;
      });
    };

    actualizar();

    window.addEventListener("scroll", actualizar, { passive: true });
    window.addEventListener("resize", actualizar);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", actualizar);
      window.removeEventListener("resize", actualizar);
    };
  }, [velocidad]);

  return (
    <div
      ref={contenedorRef}
      className={className}
      style={{
        position: "absolute",
        inset: "-12% 0",
        willChange: "transform",
      }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        priority
        sizes="100vw"
        style={{
          objectFit: "cover",
          objectPosition: "center 54%",
        }}
      />
    </div>
  );
}
