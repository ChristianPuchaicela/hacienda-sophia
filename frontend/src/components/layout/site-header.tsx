"use client";
// @spec-anchor: funcionales/institucional
// @spec-anchor: funcionales/galeria
// @spec-anchor: funcionales/redes-sociales
// @spec-anchor: funcionales/catalogo-genetica
// @spec-anchor: funcionales/catalogo-experiencias
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { InstagramIcon } from "@/components/icons/instagram-icon";
import { TikTokIcon } from "@/components/icons/tiktok-icon";
import { SocialLink } from "@/components/social/social-link";
import { WhatsAppButton } from "@/components/social/whatsapp-button";
import type { Institucional } from "@/lib/cms/types";
import { cn } from "cn";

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
  const pathname = usePathname();
  const isHome = pathname === "/";
  // Solo hace falta rastrear el scroll en la home (el header ahí empieza
  // transparente, sobre el hero). En cualquier otra página el header debe
  // verse siempre — eso se resuelve en `headerVisible` (derivado en cada
  // render) en vez de forzar `isScrolled` a `true` con un setState dentro
  // del effect, que dispara el lint react-hooks/set-state-in-effect.
  const [isScrolled, setIsScrolled] = useState(false);
  const headerVisible = !isHome || isScrolled;
  const [menuOpen, setMenuOpen] = useState(false);
  // Cerrar el menú móvil al navegar — los <Link> de Next hacen ruteo en el
  // cliente, así que sin esto el panel quedaría abierto sobre la página
  // nueva. En vez de un `useEffect` (dispara el mismo lint
  // react-hooks/set-state-in-effect que ya evitamos arriba con
  // `headerVisible`), se ajusta el estado durante el render comparando
  // contra el `pathname` anterior — el patrón que React recomienda para
  // "resetear estado cuando cambia una prop" (ver react.dev/learn/you-might-not-need-an-effect).
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    if (!isHome) return;

    // Si estamos en la home, el header aparece cuando se scrollea un poco (ej. 100px)
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    // Llamar al inicio por si la página carga ya scrolleada
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHome]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname?.startsWith(href));

  return (
    <>
      {/* Espaciador para páginas internas para que el contenido no quede debajo del header fixed */}
      {!isHome && <div className="h-[65px] sm:h-[73px] w-full" aria-hidden="true" />}
      <header className={cn(
        "fixed top-0 inset-x-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80 transition-all duration-500",
        headerVisible ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0 pointer-events-none"
      )}>
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-x-6 px-4 py-2.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
            <Image
              src="/hero/hacienda-sophia-logotipo-ecuador.png"
              alt="Hacienda Sophia"
              width={140}
              height={48}
              className="h-10 w-auto object-contain sm:h-12"
              priority
            />
          </Link>

          {/* Nav de escritorio — oculto en mobile, reemplazado por el botón
              de hamburguesa de abajo. Antes de esto, los 6 enlaces envolvían
              a 2 líneas en mobile y el spacer fijo de arriba (pensado para
              una sola línea) dejaba el header tapando el contenido. */}
          <nav aria-label="Principal" className="hidden md:flex items-center gap-x-5 text-sm font-medium">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "transition-colors hover:text-foreground",
                  isActive(link.href) ? "text-foreground font-semibold" : "text-muted-foreground",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {redes?.instagram || redes?.tiktok ? (
              <div className="hidden sm:flex items-center gap-3 text-muted-foreground">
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

            {/* Botón de hamburguesa — solo mobile/tablet (md: en adelante se
                muestra el nav completo de arriba). */}
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="menu-movil"
              aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
              className="md:hidden inline-flex items-center justify-center rounded-md p-2 text-foreground hover:bg-muted transition-colors"
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Panel de nav para mobile/tablet — lista vertical, se cierra solo
            al navegar (ver effect de arriba) o al tocar de nuevo el botón. */}
        <div
          id="menu-movil"
          className={cn(
            "md:hidden overflow-hidden border-t border-border transition-[max-height] duration-300 ease-in-out",
            menuOpen ? "max-h-96" : "max-h-0 border-t-0",
          )}
        >
          <nav aria-label="Principal (mobile)" className="flex flex-col px-4 py-2 sm:px-6">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "border-b border-border/60 py-3 text-base font-medium last:border-b-0",
                  isActive(link.href) ? "text-foreground font-semibold" : "text-muted-foreground",
                )}
              >
                {link.label}
              </Link>
            ))}

            {redes?.instagram || redes?.tiktok ? (
              <div className="flex items-center gap-4 py-3 text-muted-foreground">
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
          </nav>
        </div>
      </header>
    </>
  );
}
