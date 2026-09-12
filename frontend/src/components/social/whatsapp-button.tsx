"use client";
// @spec-anchor: funcionales/institucional
// @spec-anchor: analytics/ga4-eventos
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { trackEvent } from "@/lib/analytics/track";
import { cn } from "@/lib/utils";

/** Botón de WhatsApp reutilizado en el header (RF-001/RF-002) y en
 * `/contacto`. Dispara `whatsapp_click` (GA4) al hacer clic. */
export function WhatsAppButton({
  numero,
  mensaje,
  size = "sm",
  label = "WhatsApp",
  className,
}: {
  numero: string;
  mensaje?: string;
  size?: "sm" | "lg";
  label?: string;
  className?: string;
}) {
  return (
    <Button
      size={size}
      nativeButton={false}
      className={cn("bg-[#25D366] text-white hover:bg-[#25D366]/85", className)}
      render={
        <a
          href={buildWhatsAppLink(numero, mensaje)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Escribir por WhatsApp"
          onClick={() =>
            trackEvent("whatsapp_click", {
              page_location: typeof window !== "undefined" ? window.location.pathname : undefined,
            })
          }
        />
      }
    >
      <WhatsAppIcon className="size-4" />
      {label}
    </Button>
  );
}
