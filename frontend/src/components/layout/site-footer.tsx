// @spec-anchor: funcionales/institucional
// @spec-anchor: funcionales/galeria
// @spec-anchor: funcionales/redes-sociales
// @spec-anchor: funcionales/catalogo-genetica
import Link from "next/link";
import { InstagramIcon } from "@/components/icons/instagram-icon";
import { TikTokIcon } from "@/components/icons/tiktok-icon";
import { SocialLink } from "@/components/social/social-link";
import type { Institucional } from "@/lib/cms/types";

export function SiteFooter({ institucional }: { institucional: Institucional | null }) {
  const direccion = institucional?.ubicacion?.direccion;
  const redes = institucional?.redes_sociales;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-muted/20">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-medium text-foreground">Hacienda Sophia</p>
          {direccion ? <p>{direccion}</p> : null}
        </div>

        <nav aria-label="Enlaces del pie de página" className="flex flex-wrap gap-x-4 gap-y-1">
          <Link href="/nosotros" className="hover:text-foreground">
            Nosotros
          </Link>
          <Link href="/genetica" className="hover:text-foreground">
            Genética
          </Link>
          <Link href="/galeria" className="hover:text-foreground">
            Galería
          </Link>
          <Link href="/contacto" className="hover:text-foreground">
            Contacto
          </Link>
        </nav>

        {redes?.instagram || redes?.tiktok ? (
          <div className="flex items-center gap-3">
            {redes.instagram ? (
              <SocialLink
                href={redes.instagram}
                platform="instagram"
                label="Instagram de Hacienda Sophia"
                className="hover:text-foreground"
              >
                <InstagramIcon className="size-5" />
              </SocialLink>
            ) : null}
            {redes.tiktok ? (
              <SocialLink
                href={redes.tiktok}
                platform="tiktok"
                label="TikTok de Hacienda Sophia"
                className="hover:text-foreground"
              >
                <TikTokIcon className="size-5" />
              </SocialLink>
            ) : null}
          </div>
        ) : null}

        <p>© {year} Hacienda Sophia. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}
