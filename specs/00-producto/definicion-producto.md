---
id: SP-001..SP-012
anchor: producto/definicion-producto
title: Definición del producto y objetivos
status: aprobado
domain: producto
depends_on: []
code_paths: []
test_paths: []
---

## Descripción

Hacienda Sophia necesita una plataforma web institucional y turística que permita presentar la hacienda, sus servicios, experiencias, eventos y galería; dirigir tráfico desde redes sociales hacia la web; permitir reservas y pagos; y proporcionar un CMS para que el personal pueda administrar el contenido sin conocimientos de programación.

Este spec es el documento rector: no tiene código propio, pero todo el resto de specs deben trazar a uno o más de estos objetivos.

## Objetivos

| ID | Objetivo | Specs que lo implementan |
|---|---|---|
| SP-001 | Mostrar información de Hacienda Sophia | `funcionales/institucional` |
| SP-002 | Mostrar experiencias y servicios | `funcionales/catalogo-experiencias`, `funcionales/catalogo-genetica` |
| SP-003 | Mostrar galería fotográfica | ~~`funcionales/galeria`~~ — ver nota de alcance abajo (2026-09-17) |
| SP-004 | Integrar redes sociales | `funcionales/redes-sociales` |
| SP-005 | Permitir reservas | `funcionales/motor-reservas`, `pagos/fsm-reserva` |
| SP-006 | Permitir pagos en línea | `pagos/kushki` |
| SP-007 | Permitir transferencia bancaria con comprobante | `pagos/transferencia-bancaria` |
| SP-008 | Permitir administración de contenido mediante CMS | `cms/roles-y-permisos`, `cms/content-types` |
| SP-009 | Registrar estadísticas de visitas | `analytics/ga4-eventos` |
| SP-010 | Optimizar SEO | `funcionales/seo-tecnico` |
| SP-011 | Ser responsive | `funcionales/responsive` |
| SP-012 | Permitir crecimiento futuro del sistema | `funcionales/arquitectura-extensible`, `arquitectura/stack-y-hosting` |

## Nota de alcance pendiente

SP-002 introduce un componente de **agroturismo** (experiencias, servicios) que no existía en el brief institucional previo, centrado en el catálogo de genética Brahman. Se tratan como dos catálogos de contenido independientes (genética y experiencias) que conviven en el mismo sitio. Pendiente: lista concreta de experiencias turísticas a ofrecer (tours, hospedaje, gastronomía) — bloquea el cierre de `funcionales/catalogo-experiencias`.

**SP-003 (2026-09-17, decisión explícita del cliente):** `funcionales/galeria` dejó de implementar este objetivo — la ruta `/galeria` se reemplazó por completo por un listado de ejemplares de exhibición (`Ejemplar.en_venta = false`, ver `funcionales/catalogo-genetica`), sin ninguna galería de fotos filtrable. SP-003 ("mostrar galería fotográfica") queda **sin spec que lo implemente** hasta que se decida si se recupera en otra ruta o se retira del alcance del producto.

## Idioma

Confirmado: el sitio se construye **solo en español** por el momento. No se requiere infraestructura de localización (i18n) en esta fase.
