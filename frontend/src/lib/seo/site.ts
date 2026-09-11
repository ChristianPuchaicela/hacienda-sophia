// @spec-anchor: funcionales/seo-tecnico
//
// URL canónica del sitio, usada por sitemap.ts, robots.ts y los JSON-LD.
// Sin un dominio de producción todavía, cae a localhost — configurar
// NEXT_PUBLIC_SITE_URL cuando exista el dominio real (Hostinger, ver
// specs/01-arquitectura/stack-y-hosting.md).

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
  /\/$/,
  "",
);
