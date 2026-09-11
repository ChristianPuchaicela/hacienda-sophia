---
id: NFR-001..NFR-005
anchor: no-funcionales/rendimiento-seo-seguridad
title: Rendimiento, SEO, seguridad y accesibilidad
status: en-progreso
domain: no-funcional
depends_on: [SP-010, SP-011, SP-012]
code_paths: ["frontend/next.config.ts"]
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

## Notas técnicas — estado por categoría

Spec deliberadamente transversal; se avanzó lo que es código de aplicación,
se deja constancia de lo que es infraestructura o depende de otro spec.

- **Rendimiento — hecho, transversal desde el principio:** `next/image` en
  todas las imágenes (galería, ejemplares, hero) e ISR (`revalidate: 60`)
  en todo fetch al CMS — no es un cambio nuevo de esta pasada, ya era el
  patrón desde `funcionales/institucional`.
- **SEO — hecho:** ver `funcionales/seo-tecnico` (implementado).
- **Seguridad — parcial:**
  - Cabeceras agregadas en `frontend/next.config.ts`: `X-Content-Type-Options`,
    `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`,
    `Strict-Transport-Security` — verificadas con una instancia de
    producción temporal (`next start`, puerto separado, detenida después),
    `curl -I` confirmó las 5 cabeceras.
  - **No se agregó Content-Security-Policy** — el sitio carga fuentes de
    Google, GTM, medios de Strapi, embeds de Instagram/Google Maps; una CSP
    mal ajustada rompe alguno sin avisar hasta producción. Necesita su
    propia pasada, probada página por página, no algo para meter de paso.
  - **HTTPS**: el redirect 80→443 depende de `certbot --nginx` corriendo
    contra un dominio real en el VPS — ver la nota ya existente en
    `infra/nginx/hacienda-sophia.conf` (anchor `arquitectura/stack-y-hosting`).
    No es algo ejecutable desde este entorno.
  - **Roles y permisos en Strapi**: hecho — ver `cms/roles-y-permisos`
    (implementado).
  - **Validación de firma en webhooks de pago**: le corresponde a
    `pagos/kushki` (todavía `draft`, pausado a pedido explícito).
  - **Backups diarios de PostgreSQL**: infraestructura del VPS (cron +
    `pg_dump` en Hostinger) — no ejecutable desde este entorno.
- **Accesibilidad — parcial:**
  - Navegación por teclado: los componentes interactivos construidos hasta
    ahora usan elementos nativos (`<button>`, `<a>`) — accesibles por
    teclado por defecto, verificado de forma indirecta (nunca se usó
    `<div onClick>`).
  - **Alt text obligatorio en el CMS**: no implementado. El frontend ya
    exige un fallback razonable (`alt={foto.alternativeText || texto}`,
    nunca un `alt` vacío), pero el criterio de aceptación pide bloquear la
    *publicación* en Strapi si falta — eso requiere un lifecycle hook sobre
    la acción de publish de cada content type con campos de media,
    suficientemente delicado (bloquear publicaciones legítimas por error si
    se implementa mal) como para no meterlo de paso acá. Pendiente como
    tarea propia.
  - Contraste AA: no auditado con una herramienta (ej. axe/Lighthouse)
    todavía — el tema usa los tokens de color por defecto de shadcn
    "base-nova", que están pensados para cumplir AA, pero no se verificó
    puntualmente.
- **Escalabilidad**: Nginx/Docker en Hostinger ya están en
  `arquitectura/stack-y-hosting` (implementado); réplicas de lectura y
  Cloudflare son decisiones a tomar si el tráfico lo exige, no algo para
  implementar preventivamente ahora.
