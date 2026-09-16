"use client";
// @spec-anchor: funcionales/institucional
// @spec-anchor: funcionales/galeria
// @spec-anchor: funcionales/redes-sociales
// @spec-anchor: funcionales/catalogo-genetica
// @spec-anchor: funcionales/catalogo-experiencias
// @spec-anchor: analytics/ga4-eventos
// @spec-anchor: pagos/cancelacion-y-reembolsos
// @spec-anchor: funcionales/paginas-legales
import { Footer7 } from "@/components/ui/footer-7";
import { InstagramIcon } from "@/components/icons/instagram-icon";
import { TikTokIcon } from "@/components/icons/tiktok-icon";
import { FacebookIcon } from "@/components/icons/facebook-icon";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { trackEvent } from "@/lib/analytics/track";
import type { Institucional } from "@/lib/cms/types";

/**
 * Footer del sitio — reemplaza la fila simple anterior por el bloque de 3
 * columnas de `Footer7` (components/ui/), con datos reales del contenido
 * institucional en vez de los placeholders de ejemplo del componente
 * original (logo/descripción "Shadcnblocks.com", secciones
 * "Product/Company/Resources" a `#`).
 */
export function SiteFooter({ institucional }: { institucional: Institucional | null }) {
  const redes = institucional?.redes_sociales;
  const whatsapp = redes?.whatsapp;
  const year = new Date().getFullYear();

  const socialLinks = [
    redes?.instagram
      ? {
          icon: <InstagramIcon className="size-5" />,
          href: redes.instagram,
          label: "Instagram de Hacienda Sophia",
          onClick: () => trackEvent("social_click", { platform: "instagram" }),
        }
      : null,
    redes?.tiktok
      ? {
          icon: <TikTokIcon className="size-5" />,
          href: redes.tiktok,
          label: "TikTok de Hacienda Sophia",
          onClick: () => trackEvent("social_click", { platform: "tiktok" }),
        }
      : null,
    redes?.facebook
      ? {
          icon: <FacebookIcon className="size-5" />,
          href: redes.facebook,
          label: "Facebook de Hacienda Sophia",
          onClick: () => trackEvent("social_click", { platform: "facebook" }),
        }
      : null,
  ].filter((link) => link !== null);

  return (
    <Footer7
      logo={{
        url: "/",
        src: "/hero/hacienda-sophia-logotipo-ecuador.png",
        alt: "Hacienda Sophia",
        title: "Hacienda Sophia",
        // Dimensiones intrínsecas reales del PNG (1434x1097) -- ver
        // comentario en Footer7Props sobre por qué evita el CLS.
        width: 1434,
        height: 1097,
      }}
      description="Genética Brahman, experiencias de agroturismo y eventos."
      socialLinks={socialLinks}
      sections={[
        {
          title: "Explora",
          links: [
            { name: "Inicio", href: "/" },
            { name: "Nosotros", href: "/nosotros" },
            { name: "Genética", href: "/genetica" },
            { name: "Experiencias", href: "/experiencias" },
            { name: "Galería", href: "/galeria" },
          ],
        },
        {
          title: "Contacto",
          links: [
            { name: "Escríbenos", href: "/contacto" },
            { name: "Ubicación", href: "/contacto#ubicacion-heading" },
            // WhatsApp directo — solo si Strapi ya tiene el número
            // publicado (ver funcionales/redes-sociales), nunca inventado.
            ...(whatsapp ? [{ name: "WhatsApp directo", href: buildWhatsAppLink(whatsapp.numero, whatsapp.mensaje) }] : []),
            // "Mi reserva" (/mi-reserva) se quita del footer a pedido del
            // cliente (2026-09-16): el hilo de negocio para que un cliente
            // autogestione su reserva/cancelación todavía no está
            // decidido. La página y su código siguen intactos (no se
            // borra nada) — solo deja de promocionarse públicamente hasta
            // que se defina esa política. Sigue accesible por el link
            // directo del correo de confirmación.
          ],
        },
      ]}
      copyright={`© ${year} Hacienda Sophia. Todos los derechos reservados.`}
      // funcionales/paginas-legales (auditoría 2026-09-16): ya existen las
      // dos páginas reales, reemplaza el arreglo vacío de antes.
      legalLinks={[
        { name: "Aviso Legal", href: "/aviso-legal" },
        { name: "Política de Privacidad", href: "/politica-privacidad" },
      ]}
    />
  );
}
