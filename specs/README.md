# Hacienda Sophia — Specs (enfoque Spec Anchored)

Este directorio reemplaza el documento único de especificaciones por **specs anclados**: cada requisito vive en su propio archivo, direccionable y versionado junto al código, con un **anchor** (ancla) estable que el código debe referenciar explícitamente. Así el spec y el código no se desincronizan con el tiempo — el spec deja de ser "documentación aparte" y pasa a ser parte del contrato del repositorio.

## Cómo funciona el anclaje

1. Cada spec tiene un `anchor` único en su frontmatter, ej. `funcionales/motor-reservas`.
2. Todo archivo de código que implemente ese spec lleva, como primera línea de comentario, la referencia:
   ```ts
   // @spec-anchor: funcionales/motor-reservas
   ```
3. `scripts/check-anchors.sh` recorre el código en busca de `@spec-anchor:` y cruza contra los specs declarados:
   - Reporta **anchors huérfanos**: usados en código pero sin spec correspondiente.
   - Reporta **specs fantasma**: marcados `status: implementado` pero sin ningún archivo de código que los referencie.
4. Ciclo de vida de `status`: `draft` → `aprobado` → `en-progreso` → `implementado` → `verificado`. Claude Code actualiza este campo al trabajar cada spec — es el registro de avance del proyecto, no una tabla aparte que hay que mantener manualmente.

## Convención de carpetas

| Carpeta | Contenido |
|---|---|
| `00-producto/` | Definición del producto y objetivos (SP-XXX) |
| `01-arquitectura/` | Decisiones de stack, hosting y backend |
| `02-funcionales/` | Requisitos funcionales (RF-XXX) |
| `03-cms/` | Especificación del CMS (Strapi) |
| `04-pagos-y-reservas/` | Pagos, cancelaciones/reembolsos y la FSM de reservas |
| `05-analytics/` | Especificación de GA4 |
| `06-no-funcionales/` | Rendimiento, SEO, seguridad, accesibilidad |
| `07-diseno-ui/` | Componentes de UI reutilizables |
| `_templates/` | Plantilla para specs nuevos |
| `scripts/` | Herramienta de verificación de anclaje |

## Tabla maestra de trazabilidad

| ID(s) | Anchor | Spec | Código (planeado) | Estado |
|---|---|---|---|---|
| SP-001..012 | `producto/definicion-producto` | `00-producto/definicion-producto.md` | — (documento rector) | aprobado |
| — | `arquitectura/stack-y-hosting` | `01-arquitectura/stack-y-hosting.md` | `infra/`, `docker-compose.yml` | implementado |
| — | `arquitectura/backend-api-eleccion` | `01-arquitectura/backend-api-eleccion.md` | `backend/` (NestJS) | implementado |
| — | `arquitectura/autenticacion-backend` | `01-arquitectura/autenticacion-backend.md` | `backend/src/auth/` | implementado |
| — | `arquitectura/rate-limiting` | `01-arquitectura/rate-limiting.md` | `backend/src/app.module.ts` | implementado |
| — | `arquitectura/observabilidad-pagos` | `01-arquitectura/observabilidad-pagos.md` | `backend/src/payments/kushki/kushki.controller.ts` | implementado |
| — | `arquitectura/ci-cd` | `01-arquitectura/ci-cd.md` | `.github/workflows/ci.yml` | implementado |
| — | `arquitectura/operacion-produccion` | `01-arquitectura/operacion-produccion.md` | `backend/src/health/`, `infra/postgres/backup.sh` | en-progreso |
| RF-001, RF-002 | `funcionales/institucional` | `02-funcionales/institucional.md` | `frontend/src/app/nosotros/`, `frontend/src/app/contacto/` | implementado |
| RF-003 | `funcionales/catalogo-experiencias` | `02-funcionales/catalogo-experiencias.md` | `frontend/src/app/experiencias/` | en-progreso |
| RF-004 | `funcionales/catalogo-genetica` | `02-funcionales/catalogo-genetica.md` | `frontend/src/app/genetica/` | implementado |
| RF-005 | `funcionales/galeria` | `02-funcionales/galeria.md` | `frontend/src/app/galeria/` | implementado |
| RF-006 | `funcionales/redes-sociales` | `02-funcionales/redes-sociales.md` | `frontend/src/components/social/` | implementado |
| RF-016 | `funcionales/timeline-scroll-reveal` | `02-funcionales/timeline-scroll-reveal.md` | `frontend/src/components/timeline/` | implementado |
| RF-007, RF-008 | `funcionales/motor-reservas` | `02-funcionales/motor-reservas.md` | `backend/src/reservas/`, `backend/src/cms/`, `frontend/src/app/pagos/experiencia/[slug]/` | implementado |
| RF-013 | `funcionales/seo-tecnico` | `02-funcionales/seo-tecnico.md` | `frontend/src/app/sitemap.ts`, `frontend/src/app/robots.ts` | implementado |
| RF-014 | `funcionales/responsive` | `02-funcionales/responsive.md` | `frontend/src/app/globals.css` | implementado |
| RF-015 | `funcionales/arquitectura-extensible` | `02-funcionales/arquitectura-extensible.md` | (transversal) | aprobado |
| CMS roles | `cms/roles-y-permisos` | `03-cms/roles-y-permisos.md` | `cms/src/bootstrap/admin-roles.ts` | implementado |
| CMS-001..003 | `cms/content-types` | `03-cms/content-types.md` | `cms/src/api/` | implementado |
| PAG-001..004 | `pagos/kushki` | `04-pagos-y-reservas/kushki.md` | `backend/src/payments/kushki/`, `frontend/src/components/pagos/` | implementado |
| PAG-005..008 | `pagos/transferencia-bancaria` | `04-pagos-y-reservas/transferencia-bancaria.md` | `backend/src/payments/transferencia/` | en-progreso |
| POL-001..007 | `pagos/cancelacion-y-reembolsos` | `04-pagos-y-reservas/cancelacion-y-reembolsos.md` | `backend/src/reservas/cancelacion.service.ts`, `frontend/src/app/mi-reserva/` | implementado |
| FSM | `pagos/fsm-reserva` | `04-pagos-y-reservas/fsm-reserva.md` | `backend/src/reservas/reserva.fsm.ts` | en-progreso |
| ANL-001..003 | `analytics/ga4-eventos` | `05-analytics/ga4-eventos.md` | `frontend/src/lib/analytics/` | implementado |
| NFR | `no-funcionales/rendimiento-seo-seguridad` | `06-no-funcionales/rendimiento-seo-seguridad.md` | `frontend/next.config.ts` (transversal) | en-progreso |
| RF-017 | `diseno/hero-carousel` | `07-diseno-ui/hero-carousel.md` | `frontend/src/components/home/elegant-carousel.tsx` | implementado |
| DIS-003 | `diseno/sistema-tipografico` | `07-diseno-ui/sistema-tipografico.md` | `frontend/src/components/layout/page-hero.tsx` (+ páginas y componentes editoriales) | implementado |
| DIS-004 | `diseno/sistema-de-color-y-espaciado` | `07-diseno-ui/sistema-de-color-y-espaciado.md` | `frontend/src/app/globals.css` (+ páginas y componentes) | implementado |
| — | `diseno/carousel-3d-experiencias` | `07-diseno-ui/carousel-3d-experiencias.md` | `frontend/components/ui/carousel.tsx` | draft |

## Verificar el anclaje

```bash
bash specs/scripts/check-anchors.sh
```

Requiere bash con grep compatible con PCRE (Linux/Mac, WSL o Git Bash en Windows). Reporta anchors sin spec, specs `implementado` sin código que los referencie, y deja ver qué specs `draft` ya tienen código (señal de actualizar su estado).

## Cómo agregar un spec nuevo

1. Copiar `_templates/spec-template.md` a la carpeta de dominio correspondiente.
2. Definir `id` y `anchor` únicos, y llenar `code_paths`/`test_paths` con la ubicación planeada (aunque el código no exista todavía — es un contrato, no una constatación).
3. Añadir la fila correspondiente a la tabla maestra de este README.
