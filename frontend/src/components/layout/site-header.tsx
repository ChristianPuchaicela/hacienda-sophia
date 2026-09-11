// @spec-anchor: funcionales/institucional
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import type { Institucional } from "@/lib/cms/types";

const NAV_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Contacto" },
] as const;

/**
 * Header del sitio. Recibe el contenido institucional ya resuelto (fetch
 * hecho una vez en el layout raíz) para poder mostrar el botón de WhatsApp
 * en cualquier página — RF-001/RF-002. Si Strapi todavía no tiene el
 * content type publicado, el botón simplemente no se muestra (no se inventa
 * un número de contacto).
 */
export function SiteHeader({ institucional }: { institucional: Institucional | null }) {
  const whatsapp = institucional?.redes_sociales?.whatsapp;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Hacienda Sophia
        </Link>

        <nav aria-label="Principal" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {whatsapp ? (
          <Button
            size="sm"
            className="bg-[#25D366] text-white hover:bg-[#25D366]/85"
            render={
              <a
                href={buildWhatsAppLink(whatsapp.numero, whatsapp.mensaje)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Escribir por WhatsApp"
              />
            }
          >
            <WhatsAppIcon className="size-4" />
            WhatsApp
          </Button>
        ) : null}
      </div>
    </header>
  );
}
