// @spec-anchor: funcionales/timeline-scroll-reveal
import type { ReactNode } from "react";

/** Contenedor genérico de línea de tiempo. Cada hijo debería ser un
 * `TimelineItem` (revelado progresivo al hacer scroll). */
export function Timeline({ children, className }: { children: ReactNode; className?: string }) {
  return <ol className={className ?? "space-y-6 border-l border-border pl-6"}>{children}</ol>;
}
