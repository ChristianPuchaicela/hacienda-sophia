// @spec-anchor: funcionales/institucional
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { getInstitucional } from "@/lib/cms/institucional";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SiteHeader institucional={institucional} />
        <main className="flex-1">{children}</main>
        <SiteFooter institucional={institucional} />
      </body>
    </html>
  );
}
