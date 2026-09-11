---
id: NFR-001..NFR-005
anchor: no-funcionales/rendimiento-seo-seguridad
title: Rendimiento, SEO, seguridad y accesibilidad
status: draft
domain: no-funcional
depends_on: [SP-010, SP-011, SP-012]
code_paths: []
test_paths: []
---

## Descripción

Requisitos transversales que no pertenecen a una sola pantalla o módulo.

| Categoría | Requisito |
|---|---|
| Rendimiento | Core Web Vitals: LCP < 2.5s, CLS < 0.1, INP < 200ms. `next/image` para imágenes. ISR para páginas de contenido. |
| SEO | Ver `funcionales/seo-tecnico`. |
| Seguridad | HTTPS en todo el sitio, roles y permisos en Strapi, validación de firma en webhooks de pago, backups diarios de PostgreSQL (cron + pg_dump en Hostinger). |
| Accesibilidad | Contraste mínimo AA, alt text obligatorio en el CMS para toda imagen publicada, navegación completa por teclado. |
| Escalabilidad | Nginx + PM2/Docker en Hostinger; PostgreSQL con posibilidad de réplicas de lectura; Cloudflare como CDN/caché si el tráfico lo exige. |

## Criterios de aceptación

- Ninguna página del sitio en producción sirve contenido por HTTP sin redirección a HTTPS.
- Toda imagen subida al CMS sin texto alternativo bloquea la publicación (validación en Strapi).
