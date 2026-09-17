// @spec-anchor: funcionales/seo-tecnico
// @spec-anchor: funcionales/catalogo-experiencias
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/site";
import { getEjemplares, getEjemplaresGaleria } from "@/lib/cms/ejemplar";
import { getExperiencias } from "@/lib/cms/experiencia";

const STATIC_ROUTES: Array<{ path: string; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number }> = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/nosotros", changeFrequency: "monthly", priority: 0.7 },
  { path: "/genetica", changeFrequency: "weekly", priority: 0.8 },
  { path: "/experiencias", changeFrequency: "weekly", priority: 0.8 },
  { path: "/galeria", changeFrequency: "weekly", priority: 0.6 },
  { path: "/contacto", changeFrequency: "yearly", priority: 0.5 },
  // /mi-reserva queda afuera a propósito (2026-09-16): el hilo de negocio
  // para la autogestión de reservas todavía no está decidido (ver
  // site-footer.tsx) -- agregarla de vuelta cuando se decida.
  // funcionales/paginas-legales: /aviso-legal queda afuera a propósito
  // hasta que estén los datos reales de identificación (hoy tiene
  // `robots: { index: false }`) -- agregarla acá cuando se le quite el
  // noindex.
  { path: "/politica-privacidad", changeFrequency: "yearly", priority: 0.3 },
];

/**
 * Criterio de aceptación: "cada página nueva creada en el CMS (experiencia,
 * evento, ejemplar) aparece automáticamente en el sitemap sin intervención
 * manual". Ejemplar y Experiencia ya tienen página pública propia; Evento
 * se agrega acá mismo cuando exista una página de eventos.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [ejemplares, ejemplaresGaleria, experiencias] = await Promise.all([
    getEjemplares(),
    getEjemplaresGaleria(),
    getExperiencias(),
  ]);

  const ejemplarRoutes: MetadataRoute.Sitemap = ejemplares.map((ejemplar) => ({
    url: `${SITE_URL}/genetica/${ejemplar.slug}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  // funcionales/galeria (auditoría 2026-09-17): ejemplares de exhibición
  // (en_venta=false), fichas en /galeria/[slug] en vez de /genetica/[slug].
  const ejemplarGaleriaRoutes: MetadataRoute.Sitemap = ejemplaresGaleria.map((ejemplar) => ({
    url: `${SITE_URL}/galeria/${ejemplar.slug}`,
    changeFrequency: "weekly",
    priority: 0.5,
  }));

  const experienciaRoutes: MetadataRoute.Sitemap = experiencias.map((experiencia) => ({
    url: `${SITE_URL}/experiencias/${experiencia.slug}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const staticRoutes: MetadataRoute.Sitemap = STATIC_ROUTES.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
  }));

  return [...staticRoutes, ...ejemplarRoutes, ...ejemplarGaleriaRoutes, ...experienciaRoutes];
}
