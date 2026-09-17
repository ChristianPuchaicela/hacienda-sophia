"use client";
// @spec-anchor: funcionales/institucional
// @spec-anchor: funcionales/galeria
// @spec-anchor: funcionales/redes-sociales
// @spec-anchor: funcionales/catalogo-genetica
// @spec-anchor: funcionales/catalogo-experiencias
// @spec-anchor: diseno/sistema-tipografico
// @spec-anchor: no-funcionales/consistencia-cross-browser
import { useState, useEffect, useRef } from "react";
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

/** Páginas con un Hero oscuro a pantalla completa (home: `ElegantCarousel`,
 * resto: `PageHero` — ambos `h-screen min-h-[600px]` sobre fondo/video
 * oscuro, ver diseno/hero-carousel). En estas, el header arranca
 * transparente (mismo contenido y texto claro en todo momento — nunca hay
 * que scrollear para que el nav "aparezca") y pasa a la barra sólida de
 * siempre recién cuando el Hero terminó de scrollearse fuera de vista — no
 * a un umbral chico de píxeles, porque a media pantalla del Hero la barra
 * sólida se ve encimada de forma rara sobre la foto/video todavía visible.
 * Coincidencia exacta con NAV_LINKS, no `startsWith` — para no atrapar
 * también las fichas dinámicas de esas mismas secciones (que no tienen
 * Hero oscuro y deben verse con el header sólido desde el inicio). */
const PATHS_CON_HERO_OSCURO: ReadonlySet<string> = new Set(NAV_LINKS.map((link) => link.href));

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
  const [isScrolled, setIsScrolled] = useState(false);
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

  const headerRef = useRef<HTMLElement>(null);

  // Cerrar el menú si se hace click fuera del header
  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  const tieneHeroOscuro = PATHS_CON_HERO_OSCURO.has(pathname ?? "");
  // Transparente solo mientras hay Hero oscuro detrás Y todavía no se
  // scrolleó — en páginas sin Hero oscuro, o ya pasado ese umbral, sólido.
  const transparente = tieneHeroOscuro && !isScrolled;

  useEffect(() => {
    const handleScroll = () => {
      // Sin Hero oscuro: umbral chico, cualquier scroll leve ya es "sólido"
      // (nunca hay foto de fondo con la que se pueda ver mal encimado). Con
      // Hero oscuro: recién sólido cuando el Hero (h-screen min-h-[600px])
      // terminó de pasar.
      const umbral = tieneHeroOscuro ? Math.max(window.innerHeight, 600) : 10;
      setIsScrolled(window.scrollY > umbral);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    // Llamar al inicio por si la página carga ya scrolleada, y de nuevo al
    // navegar entre páginas (pathname en las deps) para no dejar el estado
    // de la página anterior pegado.
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [pathname, tieneHeroOscuro]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname?.startsWith(href));

  return (
    <>
      <header 
        ref={headerRef}
        className={cn(
        "fixed top-0 inset-x-0 z-50 transition-colors duration-300",
        transparente
          ? "border-b border-transparent bg-transparent"
          : "border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80"
      )}>
        {transparente ? (
          // Degradado oscuro propio, más alto que la barra de nav en sí
          // (no acotado a su altura), para que el texto blanco siempre
          // tenga contraste sin importar la foto del Hero — se disuelve de
          // forma gradual en vez de cortar en seco contra el overlay del
          // Hero (bg-gradient-to-b from-black/30 via-black/10 to-black/60),
          // que antes dejaba una costura visible justo donde terminaba la
          // barra del header.
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-black/60 via-black/25 to-transparent" />
        ) : null}
        <div className="relative mx-auto flex w-full container items-center justify-between gap-x-8 page-gutter-x py-2">
          <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
            <Image
              src="/hero/hacienda-sophia-logotipo-ecuador.png"
              alt="Hacienda Sophia"
              width={150}
              height={44}
              className="h-12 w-auto object-contain sm:h-16 lg:h-20"
              priority
            />
          </Link>

          {/* Nav de escritorio — oculto en mobile, reemplazado por el botón
              de hamburguesa de abajo. Antes de esto, los 6 enlaces envolvían
              a 2 líneas en mobile y el spacer fijo de arriba (pensado para
              una sola línea) dejaba el header tapando el contenido. */}
          <nav aria-label="Principal" className="hidden md:flex items-center gap-x-8 text-lg font-medium">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "transition-colors",
                  transparente
                    ? isActive(link.href) ? "text-white font-semibold" : "text-white/85 hover:text-white"
                    : isActive(link.href) ? "text-foreground font-semibold" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {redes?.instagram || redes?.tiktok ? (
              <div className={cn("hidden sm:flex items-center gap-3", transparente ? "text-white/85" : "text-muted-foreground")}>
                {redes.instagram ? (
                  <SocialLink
                    href={redes.instagram}
                    platform="instagram"
                    label="Instagram de Hacienda Sophia"
                    className={cn("transition-colors", transparente ? "hover:text-white" : "hover:text-foreground")}
                  >
                    <InstagramIcon className="size-5" />
                  </SocialLink>
                ) : null}
                {redes.tiktok ? (
                  <SocialLink
                    href={redes.tiktok}
                    platform="tiktok"
                    label="TikTok de Hacienda Sophia"
                    className={cn("transition-colors", transparente ? "hover:text-white" : "hover:text-foreground")}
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
              className={cn(
                "md:hidden inline-flex items-center justify-center rounded-md p-2 transition-colors",
                transparente ? "text-white hover:bg-white/10" : "text-foreground hover:bg-muted",
              )}
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Panel de nav para mobile/tablet — lista vertical, se cierra solo
            al navegar (ver effect de arriba) o al tocar de nuevo el botón.
            `bg-background` sólido (no el `/95 backdrop-blur` translúcido del
            header) — si no, el contenido de la página se transparenta detrás
            de los links y se ve como texto fantasma superpuesto. */}
        <div
          id="menu-movil"
          className={cn(
            "md:hidden overflow-hidden border-t border-border bg-background shadow-lg transition-[max-height] duration-300 ease-in-out",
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
