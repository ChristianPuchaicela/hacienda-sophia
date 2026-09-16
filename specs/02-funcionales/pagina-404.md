---
id: RF-014
anchor: funcionales/pagina-404
title: Página 404 personalizada
status: implementado
domain: funcional
depends_on: [diseno/sistema-tipografico, diseno/sistema-de-color-y-espaciado]
code_paths: ["frontend/src/app/not-found.tsx"]
test_paths: []
---

## Descripción

Auditoría 2026-09-16 (checklist de producción/SEO): no existía
`app/not-found.tsx` — cualquier URL inexistente caía en la página 404
genérica de Next.js (sin header, sin footer, sin la identidad del sitio).

## Historia de usuario

*Como visitante que llega a un enlace roto o escribe mal una URL, quiero
entender claramente que la página no existe y tener una forma obvia de
volver, en vez de ver una pantalla en blanco genérica del framework.*

## Criterios de aceptación

- Aparece automáticamente para cualquier ruta que no exista (convención
  `not-found.tsx` de Next.js App Router).
- Mantiene header y footer del sitio (hereda del layout raíz — no es una
  página aislada).
- Usa la escala tipográfica ya definida (`diseno/sistema-tipografico`), sin
  inventar un estilo nuevo.
- Incluye una acción clara para volver al inicio.
- Responsive.

## Notas técnicas

- `app/not-found.tsx` se renderiza dentro de `<main>` en `layout.tsx`
  (`SiteHeader`/`SiteFooter` ya envuelven `{children}` ahí), así que no hace
  falta repetir esa estructura.
- Reutiliza el patrón de sección centrada con divisor
  (`diseno/sistema-tipografico`, sección 2) y el mismo estilo de CTA con
  flecha que ya usa `page.tsx` ("Planifica tu visita") — sin componentes ni
  tokens de color nuevos.
- `robots.ts`/`sitemap.ts` no necesitan cambios: una 404 nunca estuvo (ni
  debía estar) en el sitemap.
