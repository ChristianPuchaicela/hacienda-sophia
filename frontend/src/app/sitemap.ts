// @spec-anchor: funcionales/seo-tecnico
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/site";
import { getEjemplares } from "@/lib/cms/ejemplar";

const STATIC_ROUTES: Array<{ path: string; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number }> = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/nosotros", changeFrequency: "monthly", priority: 0.7 },
  { path: "/genetica", changeFrequency: "weekly", priority: 0.8 },
  { path: "/galeria", changeFrequency: "weekly", priority: 0.6 },
  { path: "/contacto", changeFrequency: "yearly", priority: 0.5 },
];

/**
 * Criterio de aceptación: "cada página nueva creada en el CMS (experiencia,
 * evento, ejemplar) aparece automáticamente en el sitemap sin intervención
 * manual". Ejemplar es, por ahora, el único de esos tres con página pública
 * (`/genetica/[slug]`) — Experiencia y Evento se agregan acá mismo cuando
 * `funcionales/catalogo-experiencias` (bloqueado) y una página de eventos
 * existan.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const ejemplares = await getEjemplares();

  const ejemplarRoutes: MetadataRoute.Sitemap = ejemplares.map((ejemplar) => ({
    url: `${SITE_URL}/genetica/${ejemplar.slug}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const staticRoutes: MetadataRoute.Sitemap = STATIC_ROUTES.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
  }));

  return [...staticRoutes, ...ejemplarRoutes];
}
