// @spec-anchor: analytics/ga4-eventos
//
// Seam mínimo hacia GA4: un único punto (`trackEvent`) por el que pasan los
// eventos que otros specs necesitan disparar (`social_click` en
// funcionales/redes-sociales, `whatsapp_click` en funcionales/institucional,
// `gallery_view`/`share` en funcionales/galeria — ver la tabla de eventos en
// specs/05-analytics/ga4-eventos.md).
//
// Esto NO implementa `analytics/ga4-eventos` completo — ANL-002 (contenedor
// de Google Tag Manager) y ANL-003 (Consent Mode / banner de cookies) siguen
// pendientes y son su propio trabajo (`status: draft`). Mientras no exista
// `window.dataLayer` (GTM no instalado todavía), el evento solo se registra
// en consola en desarrollo — igual que el resto de integraciones de CMS en
// este proyecto, disparar el evento no debe romper la página.

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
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
