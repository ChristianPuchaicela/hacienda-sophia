// @spec-anchor: analytics/ga4-eventos
import Script from "next/script";
import { buildConsentDefaultScript } from "@/lib/analytics/consent";

/** Debe montarse en el layout raíz, antes de `<GoogleTagManagerLoader>` —
 * `beforeInteractive` lo saca al <head> y lo corre antes de cualquier otro
 * script, incluido GTM. Ver specs/05-analytics/ga4-eventos.md (ANL-003). */
export function ConsentDefaultScript() {
  return (
    // La regla de eslint-config-next asume el Pages Router (pages/_document.js)
    // y marca cualquier `beforeInteractive` fuera de ahí — pero para el App
    // Router, `app/layout.tsx` es exactamente el lugar documentado por
    // Next.js para esto (ver node_modules/next/dist/docs/01-app/02-guides/scripts.md,
    // "Application Scripts"). Falso positivo conocido.
    // eslint-disable-next-line @next/next/no-before-interactive-script-outside-document
    <Script id="consent-default" strategy="beforeInteractive">
      {buildConsentDefaultScript()}
    </Script>
  );
}
