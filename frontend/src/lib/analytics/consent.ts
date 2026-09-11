// @spec-anchor: analytics/ga4-eventos
//
// ANL-003: Consent Mode — "ningún dato granular se envía antes de aceptar
// el aviso de cookies". Implementa el patrón oficial de Google Consent Mode
// v2: un default "denied" se empuja al dataLayer ANTES de que cargue GTM
// (ver ConsentDefaultScript, con strategy="beforeInteractive" en el layout
// raíz), y `updateConsent` lo actualiza cuando la persona responde al
// banner. Que los tags dentro del contenedor de GTM realmente respeten
// estas señales es una configuración del propio contenedor (Additional
// Consent Checks) — eso requiere una cuenta real de GTM, ver notas
// técnicas de specs/05-analytics/ga4-eventos.md.

export const CONSENT_STORAGE_KEY = "hs_cookie_consent";

export type ConsentChoice = "granted" | "denied";

// `Window.dataLayer` se declara una sola vez, en lib/analytics/track.ts.
function readStoredChoice(): ConsentChoice | null {
  try {
    const value = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

/**
 * JS como string, inyectado por `ConsentDefaultScript` con
 * `strategy="beforeInteractive"` — debe ser plano (sin imports, se ejecuta
 * tal cual en un <script> inline antes de que cargue cualquier otra cosa).
 * Si el usuario ya había elegido antes (localStorage), arranca con ese
 * valor en vez de "denied" — evita un parpadeo de "denegado → otorgado" en
 * cada visita de alguien que ya aceptó.
 */
export function buildConsentDefaultScript(): string {
  return `
(function () {
  var choice = "denied";
  try {
    var stored = window.localStorage.getItem("${CONSENT_STORAGE_KEY}");
    if (stored === "granted" || stored === "denied") choice = stored;
  } catch (e) {}
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag("consent", "default", {
    ad_storage: choice,
    ad_user_data: choice,
    ad_personalization: choice,
    analytics_storage: choice
  });
})();
`.trim();
}

/** Llamado desde el banner de cookies cuando la persona elige. */
export function updateConsent(choice: ConsentChoice): void {
  if (typeof window === "undefined") return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push([
    "consent",
    "update",
    {
      ad_storage: choice,
      ad_user_data: choice,
      ad_personalization: choice,
      analytics_storage: choice,
    },
  ]);

  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    // Sin localStorage disponible: el consentimiento se pierde al recargar
    // y el banner vuelve a aparecer — degradación aceptable, no rompe nada.
  }
}

export function getStoredConsentChoice(): ConsentChoice | null {
  if (typeof window === "undefined") return null;
  return readStoredChoice();
}
