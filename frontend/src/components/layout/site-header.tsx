// @spec-anchor: funcionales/institucional
// @spec-anchor: funcionales/galeria
// @spec-anchor: funcionales/redes-sociales
// @spec-anchor: funcionales/catalogo-genetica
// @spec-anchor: funcionales/catalogo-experiencias
import Link from "next/link";
import Image from "next/image";
import { InstagramIcon } from "@/components/icons/instagram-icon";
import { TikTokIcon } from "@/components/icons/tiktok-icon";
import { SocialLink } from "@/components/social/social-link";
import { WhatsAppButton } from "@/components/social/whatsapp-button";
import type { Institucional } from "@/lib/cms/types";

const NAV_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/genetica", label: "Genética" },
  { href: "/experiencias", label: "Experiencias" },
  { href: "/galeria", label: "Galería" },
  { href: "/contacto", label: "Contacto" },
] as const;

/**
 * Header del sitio. Recibe el contenido institucional ya resuelto (fetch
 * hecho una vez en el layout raíz) para mostrar, en cualquier página: el
 * botón de WhatsApp (RF-001/RF-002) y los enlaces a Instagram/TikTok
 * (RF-006). Si Strapi todavía no tiene el content type publicado, cada
 * elemento simplemente no se muestra (no se inventan número ni perfiles).
 */
export function SiteHeader({ institucional }: { institucional: Institucional | null }) {
  const redes = institucional?.redes_sociales;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
          <Image
            src="/hero/hacienda-sophia-logo-ecuador.jpeg"
            alt="Hacienda Sophia"
            width={140}
            height={48}
            className="h-10 w-auto object-contain sm:h-12"
            priority
          />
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

        <div className="flex items-center gap-3">
          {redes?.instagram || redes?.tiktok ? (
            <div className="flex items-center gap-3 text-muted-foreground">
              {redes.instagram ? (
                <SocialLink
                  href={redes.instagram}
                  platform="instagram"
                  label="Instagram de Hacienda Sophia"
                  className="transition-colors hover:text-foreground"
                >
                  <InstagramIcon className="size-5" />
                </SocialLink>
              ) : null}
              {redes.tiktok ? (
                <SocialLink
                  href={redes.tiktok}
                  platform="tiktok"
                  label="TikTok de Hacienda Sophia"
                  className="transition-colors hover:text-foreground"
                >
                  <TikTokIcon className="size-5" />
                </SocialLink>
              ) : null}
            </div>
          ) : null}

          {redes?.whatsapp ? (
            <WhatsAppButton numero={redes.whatsapp.numero} mensaje={redes.whatsapp.mensaje} />
          ) : null}
        </div>
      </div>
    </header>
  );
}
