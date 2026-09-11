// @spec-anchor: funcionales/institucional
import { EmptyState } from "@/components/ui/empty-state";
import type { InstitucionalUbicacion } from "@/lib/cms/types";

/** Mapa embebido + dirección — usado tanto en /nosotros como en /contacto
 * (RF-001 y RF-002 piden ambos lo mismo). */
export function UbicacionMapa({ ubicacion }: { ubicacion?: InstitucionalUbicacion }) {
  if (!ubicacion?.mapa_embed_url) {
    return (
      <EmptyState
        title="Ubicación no disponible por el momento"
        description="El mapa y la dirección se publicarán desde el panel de contenido."
      />
    );
  }

  return (
    <div className="space-y-3">
      {ubicacion.direccion ? (
        <p className="text-sm text-muted-foreground">{ubicacion.direccion}</p>
      ) : null}
      <div className="aspect-video w-full overflow-hidden rounded-lg border border-border">
        <iframe
          src={ubicacion.mapa_embed_url}
          title="Ubicación de Hacienda Sophia"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-full w-full"
        />
      </div>
    </div>
  );
}
