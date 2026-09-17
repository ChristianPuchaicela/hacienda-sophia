---
id: RF-005
anchor: funcionales/galeria
title: Galería fotográfica
status: implementado
domain: funcional
depends_on: [SP-002]
code_paths: ["frontend/src/app/galeria/", "frontend/src/app/galeria/[slug]/", "frontend/src/components/galeria/ejemplar-galeria-card.tsx", "frontend/src/lib/cms/ejemplar.ts"]
test_paths: []
---

## Descripción

**Reemplazado por completo (auditoría 2026-09-17, a pedido explícito del
cliente):** `/galeria` ya no es la galería de fotos filtrable por
categoría/año/feria (`GaleriaItem`) — ahora lista los **ejemplares que la
hacienda tiene pero no vende** (`Ejemplar.en_venta = false`), cada uno con
ficha propia en `/galeria/[slug]` (nombre, raza, sexo, categoría,
tipo_producto, palmarés, genealogía, fotos — mismos campos que
`funcionales/catalogo-genetica`, sin caja de compra/cotización porque no
están en venta).

## Criterios de aceptación

- Un ejemplar con `en_venta = false` aparece en `/galeria` y tiene ficha en
  `/galeria/[slug]`, nunca en `/genetica` ni en `/genetica/[slug]` (ver
  `funcionales/catalogo-genetica`, que ahora filtra `en_venta = true`).
- La ficha `/galeria/[slug]` nunca muestra ningún flujo de compra/reserva
  (sin botón "Proceder al pago", sin cotización por WhatsApp).

## Notas técnicas

**Decisión del cliente (2026-09-17):** se eliminó la galería de fotos por
categoría/año/feria como página pública — el content type `GaleriaItem` y
los componentes `GaleriaExplorer`/`GaleriaCard`/`ShareButton`
(`frontend/src/components/galeria/`) y `getGaleriaItems`
(`frontend/src/lib/cms/galeria.ts`) quedaron en el repo sin usar (no se
borraron: podrían tener contenido real ya publicado en Strapi; borrar el
content type en Strapi es una decisión aparte, a tomar cuando se confirme
que no hace falta conservar ese contenido). `getGaleriaDestacados` (mismo
archivo) **sigue en uso** — alimenta "Premios y Exposiciones" en la Home
(`diseno/carousel-3d-experiencias`), no se toca.

**Campo nuevo en `Ejemplar` (`en_venta: boolean`, default `true`):**
agregado al schema de Strapi (`cms/src/api/ejemplar/content-types/ejemplar/schema.json`)
para distinguir ejemplares en venta (catálogo `/genetica`) de los de
exhibición (`/galeria`). `frontend/src/lib/cms/ejemplar.ts` expone
`getEjemplares()` (filtra `en_venta=true`, para `/genetica`) y
`getEjemplaresGaleria()` (filtra `en_venta=false`, para `/galeria`);
`getEjemplarBySlug` es compartido por ambas fichas — cada `page.tsx` valida
que el `en_venta` del ejemplar corresponda a esa ruta y hace `notFound()`
si no (así un ejemplar en venta no puede tener ficha en `/galeria/[slug]`
ni uno de exhibición en `/genetica/[slug]`).

`sitemap.ts` agrega `/galeria/${slug}` por cada ejemplar de exhibición,
mismo patrón que ya existía para `/genetica/${slug}`.
