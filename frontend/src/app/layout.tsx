// @spec-anchor: funcionales/institucional
// @spec-anchor: analytics/ga4-eventos
// @spec-anchor: funcionales/seo-tecnico
// @spec-anchor: funcionales/responsive
// @spec-anchor: no-funcionales/consistencia-cross-browser
import type { Metadata } from "next";
import { Playfair_Display } from "next/font/google";
import { MotionConfig } from "framer-motion";
import "./globals.css";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ConsentDefaultScript } from "@/components/analytics/consent-default-script";
import { GoogleTagManagerLoader } from "@/components/analytics/google-tag-manager-loader";
import { CookieConsentBanner } from "@/components/analytics/cookie-consent-banner";
import { JsonLd } from "@/components/seo/json-ld";
import { buildOrganizationJsonLd } from "@/lib/seo/json-ld";
import { SITE_URL } from "@/lib/seo/site";
import { getInstitucional } from "@/lib/cms/institucional";

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair-display",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Hacienda Sophia",
    template: "%s | Hacienda Sophia",
  },
  description:
    "Hacienda Sophia, genética brahmán que se ve, se siente y produce",
};

// El sitio se construye solo en español (ver specs/00-producto/definicion-producto.md).
export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Se hace una sola vez acá para que el header (botón de WhatsApp) y el
  // footer tengan el mismo contenido institucional en todas las páginas,
  // sin repetir el fetch por ruta.
  const institucional = await getInstitucional();

  return (
    <html
      lang="es"
      className={`${playfairDisplay.variable} h-full antialiased`}
    >
      <GoogleTagManagerLoader />
      <body className="flex min-h-full flex-col">
        {/* Primer hijo de <body>, no de <html>: un <script> normal (a
            diferencia de <GoogleTagManager>, que sí está pensado para ir
            como hermano de <body>) no es HTML válido ahí — ver el ejemplo
            "Application Scripts" de node_modules/next/dist/docs/.../scripts.md. */}
        <ConsentDefaultScript />
        <JsonLd data={buildOrganizationJsonLd(institucional)} />
        {/* auditoría 2026-09-16 (consistencia entre navegadores): ninguna
            animación de framer-motion respetaba
            prefers-reduced-motion -- MotionConfig con reducedMotion="user"
            es el mecanismo propio de la librería para esto: si el sistema
            operativo de quien visita tiene "reducir movimiento" activado,
            cambia automáticamente animaciones de transform por un simple
            fade en todos los `m.*`/`motion.*` del sitio, sin tocar cada
            componente uno por uno. No renderiza DOM propio (como
            LazyMotion), así que envolver acá no cambia nada visualmente
            para quien no tenga esa preferencia activada. */}
        <MotionConfig reducedMotion="user">
          <SiteHeader institucional={institucional} />
          <main className="flex-1">{children}</main>
          <SiteFooter institucional={institucional} />
        </MotionConfig>
        <CookieConsentBanner />
      </body>
    </html>
  );
}
