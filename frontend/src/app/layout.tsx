// @spec-anchor: funcionales/institucional
// @spec-anchor: analytics/ga4-eventos
// @spec-anchor: funcionales/seo-tecnico
// @spec-anchor: funcionales/responsive
import type { Metadata } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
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

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// auditoría 2026-09-16 (diseno/sistema-tipografico): "font-serif" se usa en
// casi todos los títulos de sección a propósito (contraste editorial contra
// el sans del resto del sitio), pero nunca se cargó una fuente real para
// eso — sin un --font-serif propio, Tailwind caía a la serif por defecto
// del sistema operativo (Georgia en Mac, Times New Roman en Windows), que
// se ve marcadamente distinta según el dispositivo de quien visita el
// sitio. Playfair Display mantiene la misma idea (serif editorial de
// contraste) pero igual en cualquier dispositivo — subsets latin-ext
// además de latin, para que tildes/ñ no cambien de fuente a mitad de
// palabra.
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
      className={`${geistSans.variable} ${geistMono.variable} ${playfairDisplay.variable} h-full antialiased`}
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
