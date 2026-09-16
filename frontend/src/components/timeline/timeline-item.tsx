"use client";
// @spec-anchor: funcionales/timeline-scroll-reveal
import { LazyMotion, domAnimation, m } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Un ítem de línea de tiempo que se revela (fade-in + desplazamiento
 * vertical corto) cuando al menos el 30% de su tarjeta entra al viewport —
 * una sola vez por carga de página, no se repite si vuelve a entrar (
 * `viewport={{ once: true }}`). Ver specs/02-funcionales/timeline-scroll-reveal.md.
 */
export function TimelineItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <LazyMotion features={domAnimation}>
      <m.li
        className={className ?? "relative"}
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        {children}
      </m.li>
    </LazyMotion>
  );
}
