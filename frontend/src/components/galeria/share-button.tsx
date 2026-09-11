"use client";
// @spec-anchor: funcionales/redes-sociales
import { useState } from "react";
import { Share2, Check } from "lucide-react";
import { trackEvent } from "@/lib/analytics/track";

/**
 * Botón de "compartir" para una publicación de la galería (RF-006). Usa la
 * Web Share API nativa cuando está disponible (móvil, navegadores modernos)
 * y cae a copiar el enlace al portapapeles cuando no — sin una URL propia
 * por foto (RF-005 no pide fichas individuales por item), comparte el
 * enlace a la galería con el título de la publicación.
 */
export function ShareButton({ title, url }: { title: string; url: string }) {
  const [copiado, setCopiado] = useState(false);

  async function handleShare() {
    trackEvent("share", { method: "web_share", content_type: "gallery_item", item_id: title });

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // El usuario canceló el share sheet — no es un error a mostrar.
        return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Sin Web Share API ni Clipboard API disponibles: no hay nada más que
      // ofrecer sin abrir intents específicos por red, que no pidió el spec.
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      {copiado ? <Check className="size-4" /> : <Share2 className="size-4" />}
      {copiado ? "Enlace copiado" : "Compartir"}
    </button>
  );
}
