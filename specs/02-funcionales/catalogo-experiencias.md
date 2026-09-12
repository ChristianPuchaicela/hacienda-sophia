---
id: RF-003
anchor: funcionales/catalogo-experiencias
title: Catálogo de Experiencias y Servicios
status: en-progreso
domain: funcional
depends_on: [SP-002]
code_paths: ["frontend/src/app/experiencias/", "frontend/src/app/experiencias/[slug]/"]
test_paths: ["frontend/app/experiencias/__tests__/"]
---

## Descripción

Listado de experiencias turísticas (tours, visitas guiadas, actividades agroturísticas) con ficha de detalle: nombre, descripción, duración, precio, capacidad, imágenes, disponibilidad.

## Historia de usuario

*Como turista interesado en la ganadería, quiero ver qué experiencias ofrece la hacienda y cuánto cuestan, para decidir cuál reservar.*

## Criterios de aceptación

- Cada experiencia tiene una URL única (`/experiencias/[slug]`) indexable por buscadores.
- Si una experiencia no tiene cupos disponibles, se muestra "Sin disponibilidad" en vez de permitir la reserva (evita overbooking).

## Pendiente (bloqueante)

Lista concreta de experiencias a ofrecer — ver `producto/definicion-producto`, nota de alcance sobre SP-002. No cerrar `status: aprobado` hasta tener esta lista del cliente.

## Notas técnicas

**Infraestructura construida, contenido real pendiente.** El content type
`Experiencia` ya existía en Strapi (`cms/content-types`, con `disponible` y
`estado` como override manual del editor mientras no exista
`funcionales/motor-reservas`). Esta pasada agrega el frontend que faltaba:

- `frontend/src/lib/cms/experiencia.ts` — fetchers (`getExperiencias`,
  `getExperienciaBySlug`) y `puedeReservarse()` (regla del criterio de
  aceptación: `disponible && estado === "activa"`).
- `/experiencias` (listado, sin filtros — RF-003 no los pide) y
  `/experiencias/[slug]` (ficha), mismo patrón que
  `funcionales/catalogo-genetica`: `EmptyState` si no hay contenido,
  `next/image`, ISR (`revalidate: 60`).
- Enlace "Experiencias" agregado a `SiteHeader` y a `sitemap.ts`
  (criterio de `funcionales/seo-tecnico`: nueva página del CMS aparece en el
  sitemap sin intervención manual).
- `JsonLd` `Product` (`buildExperienciaProductJsonLd`) — a diferencia de
  `Ejemplar` sí incluye `offers.price` real (el campo es obligatorio en el
  content type).
- `view_experience` (GA4) conectado en la ficha, mismo evento que
  `funcionales/catalogo-genetica` ya usaba para ejemplares.

**CTA de reserva — degradado a propósito:** no existe todavía
`funcionales/motor-reservas` (sigue `draft`, depende de `04-pagos-y-reservas`
pausado). En vez de construir un botón "Reservar" que no lleva a ningún
flujo real, la ficha reutiliza el mismo patrón de
`funcionales/catalogo-genetica` ("Solicitar cotización" por WhatsApp): si
`puedeReservarse()` y hay un número de WhatsApp publicado, se ofrece
"Reservar por WhatsApp"; si no, un texto informativo. Conectar al motor de
reservas real cuando ese spec exista.

**Verificado en vivo:** con un registro de prueba insertado directamente en
`strapi.experiencias` (creado y borrado después, mismo método usado para
verificar `cms/content-types`) — la ficha (`/experiencias/[slug]`, ruta
dinámica) mostró correctamente nombre, badge "Disponible", duración
formateada ("1.5 h"), precio ("$35,00"), capacidad y descripción, sin
errores de consola. El listado (`/experiencias`, ruta estática con ISR)
tardó más de un ciclo de revalidación en reflejar el registro nuevo — mismo
comportamiento de caché de `next dev` ya observado con otras páginas ISR de
este proyecto, no un defecto del código (la función de fetch es la misma
que usa la ficha, que sí mostró datos frescos de inmediato).

**Pendiente, no bloqueante para este spec:** una página de reservas real
(fecha, personas, pago) es responsabilidad de `funcionales/motor-reservas` +
`pagos/*`, todavía `draft`/pausados a pedido explícito.
