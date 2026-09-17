---
id: RF-013
anchor: funcionales/seo-tecnico
title: SEO técnico
status: implementado
domain: funcional
depends_on: [SP-010]
code_paths: ["frontend/src/app/sitemap.ts", "frontend/src/app/robots.ts", "frontend/src/lib/seo/", "frontend/src/components/seo/", "frontend/next.config.ts"]
test_paths: []
---

## Descripción

Meta tags dinámicos por página (título, descripción, Open Graph) generados desde los campos del CMS. `sitemap.xml` y `robots.txt` autogenerados. Datos estructurados JSON-LD para `Organization`, `LocalBusiness`, `Product` y `Event`.

## Criterios de aceptación

- Cada página nueva creada en el CMS (experiencia, evento, ejemplar) aparece automáticamente en el sitemap sin intervención manual del equipo de desarrollo.

## Notas técnicas

**Estado de la implementación:**
- `frontend/src/app/sitemap.ts` y `robots.ts`: convenciones nativas de
  Next.js (`MetadataRoute.Sitemap`/`Robots`). El sitemap incluye las rutas
  estáticas más `/genetica/[slug]` por cada `Ejemplar` publicado — **
  verificado en vivo**: con el Ejemplar de prueba "HS Heredera" publicado
  en Strapi, `/genetica/hs-heredera` apareció en `/sitemap.xml` sin tocar
  código. Cumple el criterio de aceptación para `ejemplar`; `experiencia` y
  `evento` quedan afuera porque ninguno tiene página pública todavía
  (`funcionales/catalogo-experiencias` bloqueado; no existe una página de
  eventos) — agregarlos a `sitemap.ts` cuando esas páginas existan.
  **2026-09-17:** se agregó también `/galeria/[slug]` por cada `Ejemplar`
  con `en_venta=false` (ejemplares de exhibición, ver
  `funcionales/galeria`), mismo patrón que `/genetica/[slug]`.
- `frontend/src/lib/seo/json-ld.ts` + `frontend/src/components/seo/json-ld.tsx`:
  `LocalBusiness` a nivel de sitio (layout raíz, con los datos de
  Institucional que existan) y `Product` en cada ficha de Ejemplar
  (categoría, imágenes, disponibilidad mapeada desde `estado_venta`) —
  verificados en el navegador con datos reales. Sin `offers.price`: no hay
  precio de lista (el flujo es "solicitar cotización"), no se inventa uno.
  `Event` (para Evento) no se implementó — no existe página de eventos
  todavía.
- Meta tags dinámicos (título, descripción, Open Graph) ya existían página
  por página desde que se implementaron (`generateMetadata`/`metadata` en
  cada spec) — acá se completó Open Graph en la ficha de Ejemplar
  (imagen principal) y se agregó `metadataBase` en el layout raíz.
- `NEXT_PUBLIC_SITE_URL` (opcional, ver `frontend/.env.example`) — el
  dominio de producción (`https://haciendasophia.com`) ya existe desde
  hace varias sesiones; falta confirmar si esa variable está seteada así
  en el `.env` del VPS. Mientras no lo esté, `sitemap.xml`, `robots.txt` y
  todo `alternates.canonical` publican URLs de `http://localhost:3000` en
  vivo — bloqueante real, no cosmético.
- auditoría 2026-09-16 (checklist de producción/SEO): se agregó
  `alternates.canonical` a cada página estática y a los `[slug]` dinámicos
  de Ejemplar/Experiencia (antes ninguna página lo declaraba). `robots.ts`
  ahora también `disallow`ea `/staff` y `/pagos/prueba` (panel
  autenticado y página de prueba de sandbox, ninguna con contenido
  público) — reforzado con el header `X-Robots-Tag` en `next.config.ts`
  para `/staff` (su layout es Client Component, no puede exportar
  `metadata`) y `robots: { index: false }` en `pagos/prueba/page.tsx`
  (Server Component). `sitemap.ts` suma `/politica-privacidad`
  (`funcionales/paginas-legales`); `/aviso-legal` queda afuera del sitemap
  hasta que tenga los datos de identificación reales y se le quite su
  propio `noindex`. `/mi-reserva` se agregó y se quitó de vuelta el mismo
  día (2026-09-16): el cliente pidió no promocionar esa página todavía —
  el hilo de negocio para que un cliente autogestione su reserva/
  cancelación no está decidido. Ahora tiene su propio `robots: { index:
  false }` y no está en el footer (ver `site-footer.tsx`) — el código y la
  ruta siguen intactos, solo deja de promocionarse/indexarse.
