// @spec-anchor: funcionales/institucional
import type { InstitucionalUbicacion } from "@/lib/cms/types";

/** Mapa embebido + dirección — usado tanto en /nosotros como en /contacto
 * (RF-001 y RF-002 piden ambos lo mismo). */
export function UbicacionMapa({ ubicacion }: { ubicacion?: InstitucionalUbicacion }) {
  // Utilizamos la URL proporcionada como default en caso de que el CMS no tenga una configurada.
  const mapUrl = ubicacion?.mapa_embed_url || "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3989.7505445049796!2d-76.98897392503544!3d-0.3339635996627525!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x91d7b92b18fbe2d7%3A0xd0344cc0f046ab97!2sHacienda%20Sophia!5e0!3m2!1ses-419!2sec!4v1789179577546!5m2!1ses-419!2sec";

  return (
    <div className="space-y-3">
      {ubicacion?.direccion ? (
        <p className="text-sm text-muted-foreground">{ubicacion.direccion}</p>
      ) : null}
      <div className="aspect-video w-full overflow-hidden rounded-lg border border-border shadow-sm">
        <iframe
          src={mapUrl}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen={true}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          title="Ubicación de Hacienda Sophia"
          className="h-full w-full"
        />
      </div>
    </div>
  );
}
