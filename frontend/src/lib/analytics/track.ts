// @spec-anchor: analytics/ga4-eventos
//
// Punto único (`trackEvent`) por el que pasan los eventos que otros specs
// disparan (`social_click` en funcionales/redes-sociales, `whatsapp_click`
// en funcionales/institucional, `gallery_view`/`share` en
// funcionales/galeria, `view_experience` en funcionales/catalogo-genetica,
// `generate_lead` en funcionales/institucional — ver la tabla completa de
// eventos en specs/05-analytics/ga4-eventos.md).
//
// `ConsentDefaultScript` (frontend/src/components/analytics/) inicializa
// `window.dataLayer` antes que cualquier otro script en la página (ANL-003),
// así que en la práctica siempre existe — empujar acá es seguro incluso
// sin GTM instalado todavía (GTM_ID no configurado, ver
// google-tag-manager-loader.tsx): el evento queda en el arreglo sin que
// nadie lo lea, no rompe nada. El fallback de consola es solo por si algo
// corrió antes de que el script de consentimiento inicializara el arreglo.

// `unknown[]`, no `Record<string, unknown>[]`: GTM también recibe arreglos
// tipo `["consent", "default", {...}]` (ver lib/analytics/consent.ts), no
// solo objetos planos de evento. Declaración única — `consent.ts` reusa
// este mismo global en vez de redeclararlo (TS exige que todas las
// declaraciones de `Window.dataLayer` coincidan exactamente).
declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export function trackEvent(event: string, params: Record<string, unknown> = {}): void {
  if (typeof window === "undefined") return;

  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event, ...params });
    return;
  }

  if (process.env.NODE_ENV !== "production") {
    console.debug(`[analytics] (GTM no instalado todavía) ${event}`, params);
  }
}
