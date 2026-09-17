"use client"

import React from "react"
import { cn } from "cn"
import { InstagramIcon } from "@/components/icons/instagram-icon"
import { FacebookIcon } from "@/components/icons/facebook-icon"
import { TwitterIcon } from "@/components/icons/twitter-icon"
import { LinkedinIcon } from "@/components/icons/linkedin-icon"

// Nota de integración: el componente original (registro de bloques
// shadcn-style) importa los iconos sociales de `react-icons/fa`. Este
// proyecto no usa `react-icons` — el patrón establecido (ver
// `components/icons/whatsapp-icon.tsx`, `instagram-icon.tsx`,
// `tiktok-icon.tsx`) es tener SVGs propios livianos para glifos de marca que
// lucide-react ya no incluye, en vez de sumar una dependencia de icon-pack
// completa solo para 3-4 iconos. Se agregaron `facebook-icon.tsx`,
// `twitter-icon.tsx` y `linkedin-icon.tsx` siguiendo el mismo patrón, y se
// reutiliza el `InstagramIcon` que ya existía.

interface Footer7Props {
  logo?: {
    url: string
    src: string
    alt: string
    title: string
    /** Dimensiones intrínsecas reales del archivo (no el tamaño en
     * pantalla, que sigue viniendo de `h-8 w-auto`) -- sin esto el <img>
     * no reserva espacio y causa CLS al cargar (auditoría 2026-09-16). */
    width?: number
    height?: number
  }
  sections?: Array<{
    title: string
    links: Array<{ name: string; href: string }>
  }>
  description?: string
  socialLinks?: Array<{
    icon: React.ReactElement
    href: string
    label: string
    /** Opcional — ej. para disparar tracking (GA4 `social_click`) al hacer
     * clic, igual que el resto de enlaces sociales del sitio. */
    onClick?: () => void
  }>
  copyright?: string
  legalLinks?: Array<{
    name: string
    href: string
  }>
}

const defaultSections = [
  {
    title: "Product",
    links: [
      { name: "Overview", href: "#" },
      { name: "Pricing", href: "#" },
      { name: "Marketplace", href: "#" },
      { name: "Features", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { name: "About", href: "#" },
      { name: "Team", href: "#" },
      { name: "Blog", href: "#" },
      { name: "Careers", href: "#" },
    ],
  },
  {
    title: "Resources",
    links: [
      { name: "Help", href: "#" },
      { name: "Sales", href: "#" },
      { name: "Advertise", href: "#" },
      { name: "Privacy", href: "#" },
    ],
  },
]

const defaultSocialLinks = [
  { icon: <InstagramIcon className="size-5" />, href: "#", label: "Instagram" },
  { icon: <FacebookIcon className="size-5" />, href: "#", label: "Facebook" },
  { icon: <TwitterIcon className="size-5" />, href: "#", label: "Twitter" },
  { icon: <LinkedinIcon className="size-5" />, href: "#", label: "LinkedIn" },
]

const defaultLegalLinks = [
  { name: "Terms and Conditions", href: "#" },
  { name: "Privacy Policy", href: "#" },
]

// Tailwind necesita clases literales (no interpola `grid-cols-${n}` en
// tiempo de build) — mapa chico para adaptar la grilla a la cantidad real
// de `sections` en vez de asumir siempre 3 (un consumidor con 1 o 2
// secciones reales, como el footer real del sitio, quedaría con columnas
// vacías si esto quedara fijo en `md:grid-cols-3`).
const SECTION_GRID_COLS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-2 md:grid-cols-3",
}

export const Footer7 = ({
  logo = {
    url: "https://www.shadcnblocks.com",
    src: "https://cdn.21st.dev/assets/mirror/31/312257931df7cfb368e5050011630292d548b932658ebb815c426223f580d172.svg",
    alt: "logo",
    title: "Shadcnblocks.com",
  },
  sections = defaultSections,
  description = "A collection of components for your startup business or side project.",
  socialLinks = defaultSocialLinks,
  copyright = "© 2024 Shadcnblocks.com. All rights reserved.",
  legalLinks = defaultLegalLinks,
}: Footer7Props) => {
  return (
    // El componente original usa <section> — pero esto ES el pie de página
    // de quien lo use, así que corresponde el landmark <footer> (lectores
    // de pantalla, estructura semántica), no un <section> genérico.
    <footer className="w-full border-t border-border bg-background">
      <div className="mx-auto w-full container page-gutter-x py-8 md:py-0 md:pt-4">
        <div className="flex w-full flex-col justify-between gap-10 lg:flex-row lg:items-start lg:text-left">
          <div className="flex w-full flex-col justify-between gap-6 lg:items-start">
            {/* Logo */}
            <div className="flex items-center gap-2 lg:justify-start">
              <a href={logo.url}>
                {/* eslint-disable-next-line @next/next/no-img-element -- `src` es una URL arbitraria provista por el consumidor del componente, no un asset propio del sitio (no aplica next/image + remotePatterns aquí). */}
                <img
                  src={logo.src}
                  alt={logo.alt}
                  title={logo.title}
                  width={logo.width}
                  height={logo.height}
                  className="h-8 w-auto"
                />
              </a>
              <h2 className="text-xl font-semibold">{logo.title}</h2>
            </div>
            <p className="text-sm text-muted-foreground md:max-w-[70%]">
              {description}
            </p>
            {socialLinks.length > 0 ? (
              <ul className="flex items-center space-x-6 text-muted-foreground">
                {socialLinks.map((social, idx) => (
                  <li key={idx} className="font-medium hover:text-primary">
                    <a
                      href={social.href}
                      aria-label={social.label}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={social.onClick}
                    >
                      {social.icon}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          {sections.length > 0 ? (
            <div
              className={cn(
                "grid w-full gap-6 lg:gap-20",
                SECTION_GRID_COLS[Math.min(sections.length, 3)] ?? "md:grid-cols-3",
              )}
            >
              {sections.map((section, sectionIdx) => (
                <div key={sectionIdx}>
                  <h3 className="mb-4 font-bold">{section.title}</h3>
                  <ul className="space-y-3 text-sm text-muted-foreground">
                    {section.links.map((link, linkIdx) => (
                      <li
                        key={linkIdx}
                        className="font-medium hover:text-primary"
                      >
                        <a href={link.href}>{link.name}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : null}
        </div>
        <div className="mt-8 flex flex-col justify-between gap-4 border-t py-8 text-xs font-medium text-muted-foreground md:flex-row md:items-center md:text-left">
          <p className="order-2 lg:order-1">{copyright}</p>
          {legalLinks.length > 0 ? (
            <ul className="order-1 flex flex-col gap-2 md:order-2 md:flex-row">
              {legalLinks.map((link, idx) => (
                <li key={idx} className="hover:text-primary">
                  <a href={link.href}> {link.name}</a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </footer>
  )
}
