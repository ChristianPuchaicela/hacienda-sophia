// @spec-anchor: funcionales/catalogo-experiencias
import { cn } from "cn";
import { puedeReservarse, type Experiencia } from "@/lib/cms/experiencia";

export function DisponibilidadBadge({ experiencia }: { experiencia: Experiencia }) {
  const disponible = puedeReservarse(experiencia);

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        disponible ? "bg-emerald-600 text-white" : "bg-muted text-muted-foreground",
      )}
    >
      {disponible ? "Disponible" : "Sin disponibilidad"}
    </span>
  );
}
