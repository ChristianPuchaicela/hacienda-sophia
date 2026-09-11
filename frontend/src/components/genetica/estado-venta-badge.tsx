// @spec-anchor: funcionales/catalogo-genetica
import { cn } from "cn";
import { EJEMPLAR_ESTADO_VENTA_LABELS, type EjemplarEstadoVenta } from "@/lib/cms/ejemplar";

const ESTADO_STYLES: Record<EjemplarEstadoVenta, string> = {
  disponible: "bg-emerald-600 text-white",
  reservado: "bg-amber-500 text-white",
  vendido: "bg-muted text-muted-foreground",
};

export function EstadoVentaBadge({ estado }: { estado: EjemplarEstadoVenta }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        ESTADO_STYLES[estado],
      )}
    >
      {EJEMPLAR_ESTADO_VENTA_LABELS[estado]}
    </span>
  );
}
