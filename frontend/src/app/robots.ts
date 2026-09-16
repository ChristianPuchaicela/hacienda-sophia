// @spec-anchor: funcionales/seo-tecnico
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // auditoría 2026-09-16 (checklist SEO): panel de staff (autenticado,
      // sin contenido público) y la página de prueba del sandbox de
      // Kushki -- ninguna de las dos debe rastrearse. Reforzado además con
      // el header X-Robots-Tag (staff, ver next.config.ts) y `robots:
      // { index: false }` (pagos/prueba, Server Component) -- esto acá es
      // la señal de rastreo, no la única barrera.
      disallow: ["/staff", "/pagos/prueba"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
