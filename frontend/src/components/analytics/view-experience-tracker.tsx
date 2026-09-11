"use client";
// @spec-anchor: analytics/ga4-eventos
import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics/track";

/** ANL: `view_experience` — "Se abre la ficha de una experiencia o
 * ejemplar" (ver specs/05-analytics/ga4-eventos.md). Componente sin UI:
 * se monta en la página de detalle (Server Component) solo para disparar
 * el evento una vez, al abrir la ficha. */
export function ViewExperienceTracker({
  itemId,
  itemName,
  itemCategory,
}: {
  itemId: string;
  itemName: string;
  itemCategory: string;
}) {
  useEffect(() => {
    trackEvent("view_experience", { item_id: itemId, item_name: itemName, item_category: itemCategory });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- disparar solo al montar la ficha, no en cada re-render.
  }, []);

  return null;
}
