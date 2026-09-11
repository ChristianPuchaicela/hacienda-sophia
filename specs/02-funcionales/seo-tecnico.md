---
id: RF-013
anchor: funcionales/seo-tecnico
title: SEO técnico
status: draft
domain: funcional
depends_on: [SP-010]
code_paths: ["frontend/app/sitemap.ts", "frontend/app/robots.ts", "frontend/lib/seo/"]
test_paths: []
---

## Descripción

Meta tags dinámicos por página (título, descripción, Open Graph) generados desde los campos del CMS. `sitemap.xml` y `robots.txt` autogenerados. Datos estructurados JSON-LD para `Organization`, `LocalBusiness`, `Product` y `Event`.

## Criterios de aceptación

- Cada página nueva creada en el CMS (experiencia, evento, ejemplar) aparece automáticamente en el sitemap sin intervención manual del equipo de desarrollo.
