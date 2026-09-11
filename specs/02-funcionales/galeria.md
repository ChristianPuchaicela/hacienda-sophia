---
id: RF-005
anchor: funcionales/galeria
title: Galería fotográfica
status: implementado
domain: funcional
depends_on: [SP-003]
code_paths: ["frontend/src/app/galeria/", "frontend/src/components/galeria/", "frontend/src/lib/cms/galeria.ts"]
test_paths: ["frontend/src/app/galeria/__tests__/"]
---

## Descripción

Galería filtrable por categoría (Campeones / Hacienda / Experiencias / Eventos), año y feria.

## Criterios de aceptación

- Las imágenes cargan de forma progresiva (lazy loading) y no bloquean el renderizado inicial de la página — impacta directamente `no-funcionales/rendimiento-seo-seguridad` (Core Web Vitals).
- Los filtros combinan entre sí (categoría + año + feria) sin recargar la página completa.

## Notas técnicas

Contenido consumido desde Strapi (`GaleriaItem`, Collection — ver
`cms/content-types`) vía ISR (60s, mismo criterio que CMS-001).

**Estado de la implementación (frontend):** `frontend/src/app/galeria/page.tsx`
trae la colección en el servidor; `GaleriaExplorer` (Client Component) filtra
en memoria (categoría + año + feria, combinables, sin recargar la página) y
abre cada foto en un lightbox (`@base-ui/react/dialog`, envuelto en
`frontend/src/components/ui/dialog.tsx`). Las imágenes usan `next/image` con
`fill` + `sizes` (sin `priority`, por lo tanto lazy por defecto) para cumplir
el criterio de no bloquear el renderizado inicial. El content type
`GaleriaItem` ya existe en Strapi (`cms/src/api/galeria-item/`, ver
`cms/content-types`, ahora `implementado`); el fetch sigue siendo tolerante
a fallos (log + arreglo vacío) para cuando Strapi no responde o todavía no
hay ítems publicados — verificado en vivo, incluida la validación de la
enumeración `categoria` (Strapi rechaza valores fuera de
campeones/hacienda/experiencias/eventos con un 400 claro).

`next.config.ts` agrega `images.remotePatterns` para los hosts de Strapi
(localhost/cms en desarrollo y docker-compose; el host de `STRAPI_URL` si
apunta a un dominio de producción) — necesario para que `next/image` pueda
servir los archivos subidos al CMS.
