// @spec-anchor: funcionales/institucional
// @spec-anchor: analytics/ga4-eventos
// @spec-anchor: funcionales/seo-tecnico
// @spec-anchor: funcionales/responsive
import type { Metadata } from "next";
import { Playfair_Display } from "next/font/google";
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
    "Hacienda Sophia — genética Brahman, experiencias de agroturismo y eventos.",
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
        <SiteHeader institucional={institucional} />
        <main className="flex-1">{children}</main>
        <SiteFooter institucional={institucional} />
        <CookieConsentBanner />
      </body>
    </html>
  );
}
