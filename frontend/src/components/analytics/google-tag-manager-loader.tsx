// @spec-anchor: analytics/ga4-eventos
import { GoogleTagManager } from "@next/third-parties/google";

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

/**
 * ANL-002: "implementación vía Google Tag Manager (no gtag.js embebido
 * directamente)". No hay un contenedor de GTM real todavía (`GTM-XXXXXXX`
 * es una credencial de una cuenta de Google Tag Manager que este proyecto
 * no tiene) — mientras `NEXT_PUBLIC_GTM_ID` no esté configurado, este
 * componente no renderiza nada. `trackEvent` (frontend/src/lib/analytics/track.ts)
 * sigue funcionando igual (loguea en consola en desarrollo) sin GTM instalado.
 */
export function GoogleTagManagerLoader() {
  if (!GTM_ID) return null;
  return <GoogleTagManager gtmId={GTM_ID} />;
}
