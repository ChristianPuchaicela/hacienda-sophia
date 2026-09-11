---
id: RF-004
anchor: funcionales/catalogo-genetica
title: Catálogo de Genética
status: implementado
domain: funcional
depends_on: [SP-002]
code_paths: ["frontend/src/app/genetica/", "frontend/src/app/genetica/[slug]/", "frontend/src/components/genetica/", "frontend/src/lib/cms/ejemplar.ts"]
test_paths: ["frontend/src/app/genetica/__tests__/"]
---

## Descripción

Catálogo de venta de ejemplares, toros, novillas, semen y embriones, con etiqueta de estado (Disponible / Reservado / Vendido). Reutiliza el catálogo ya definido en el brief de diseño original.

## Criterios de aceptación

- Un ejemplar marcado "Vendido" no permite iniciar una solicitud de cotización — solo muestra la ficha informativa.
- El estado de venta se controla desde el CMS (`Ejemplar.estado_venta`, ver `cms/content-types`) y se refleja en el catálogo público en menos de 60s tras publicar el cambio.

## Notas técnicas

**"Reutiliza el catálogo ya definido en el brief de diseño original":** el
documento narrativo `Hacienda-Sophia-SDD-Especificaciones.md` que menciona
`CLAUDE.md` como referencia no existe en este repositorio — no se pudo
consultar. Se construyó un catálogo nuevo, consistente con el resto del
sitio (mismo patrón de grilla + filtros + estado vacío que
`funcionales/galeria`), sin poder verificar contra ese brief.

**Slug agregado a `Ejemplar`:** igual que `ubicacion` en `Institucional`,
`cms/content-types` no listaba un campo `slug` para `Ejemplar`, pero este
spec sí planea una ficha en `/genetica/[slug]`. Se agregó `slug` (uid sobre
`nombre`) al schema de Strapi y se documentó en `cms/content-types`.

**"Solicitud de cotización":** no hay spec que defina un canal dedicado
(formulario propio, CRM, etc.). Se implementó reutilizando el botón de
WhatsApp ya construido para `funcionales/institucional`
(`WhatsAppButton`), con un mensaje prellenado que nombra al ejemplar —
mismo número que `Institucional.redes_sociales.whatsapp`. Si ese dato no
existe todavía en el CMS, se muestra un aviso en vez de un botón roto. El
botón/aviso no se muestra en absoluto cuando `estado_venta === "vendido"`
(solo la ficha informativa), cumpliendo el criterio de aceptación
literalmente.

**Filtro por tipo de producto** (toro/novilla/semen/embrión) en `/genetica`,
en memoria, mismo patrón que `funcionales/galeria` — la descripción de este
spec nombra esas cuatro categorías explícitamente. Sin filtro por
sexo/estado (no los pide el criterio de aceptación; el estado ya se ve como
badge en cada tarjeta).

**Rich text compartido:** `palmares`/`genealogia` usan el mismo renderer de
`historia` (párrafos separados por línea en blanco) — extraído a
`frontend/src/components/ui/rich-text.tsx` para no duplicar la lógica entre
specs (antes vivía solo en `funcionales/institucional`).
