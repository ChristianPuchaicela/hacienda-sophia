---
id: CMS-001, CMS-002, CMS-003
anchor: cms/content-types
title: Content types y flujo editorial
status: implementado
domain: cms
depends_on: [SP-001, SP-002, SP-003, SP-008]
code_paths: ["cms/src/api/", "cms/src/components/compartido/", "cms/src/index.ts"]
test_paths: []
---

## Descripción — Content Types

| Content Type | Tipo | Campos principales |
|---|---|---|
| `Institucional` | Single Type | historia (richtext), vision, mision, valores (repetible), hitos (repetible: año, título, descripción), redes_sociales, ubicacion (dirección, url de mapa embebido) |
| `Experiencia` | Collection | nombre, slug, descripción, duración, precio, capacidad_máxima, imágenes, disponibilidad, estado |
| `Evento` | Collection | nombre, fecha_inicio, fecha_fin, descripción, cupo, precio, imágenes, estado |
| `Ejemplar` | Collection | nombre, slug, raza, sexo, categoría, palmarés, genealogía, fotos, tipo_producto, estado_venta, en_venta |
| `GaleriaItem` | Collection | archivo, categoría, feria, año, destacado, título y descripción (estos 2 últimos solo para cuando `destacado` alimenta "Premios y Exposiciones" del Home — ver diseno/carousel-3d-experiencias). **Ya no alimenta la página `/galeria`** (ver nota 2026-09-17 abajo) — sigue existiendo solo para "Premios y Exposiciones". |
| `Certificacion` | Collection | nombre, entidad emisora, fecha, imagen del sello, descripción |
| `FAQ` | Collection | pregunta, respuesta, categoría |
| `Testimonio` | Collection | nombre_cliente, texto, calificación, foto |
| `PoliticaCancelacion` | Single Type | texto_politica, plazos_horas (editable — ver `pagos/cancelacion-y-reembolsos`) |
| `Reserva` | **No creado en Strapi** — ver nota debajo | cliente, experiencia/evento, fecha, personas, método_pago, estado (FSM), comprobante |

> `ubicacion` de `Institucional` se agregó al implementar `funcionales/institucional`
> (RF-001/RF-002 piden mapa embebido + dirección, campo que faltaba en esta tabla).
> `slug` de `Ejemplar` se agregó al implementar `funcionales/catalogo-genetica`
> (RF-004 planea una ficha en `/genetica/[slug]`, mismo patrón de hueco).
> `en_venta` de `Ejemplar` se agregó el 2026-09-17 al reemplazar
> `funcionales/galeria` — distingue ejemplares en venta (`/genetica`) de
> los de exhibición (`/galeria`), ver notas técnicas de ambos specs.

> **`Reserva` — decisión al implementar este spec:** no se creó como content
> type de Strapi. `pagos/fsm-reserva` establece que el Backend/NestJS
> (`backend/src/reservas/reserva.fsm.ts` + Prisma, esquema `backend` de
> Postgres) es la única fuente de verdad del ciclo de vida de una reserva.
> Modelarla también en Strapi (esquema `strapi`) crearía dos fuentes de
> verdad para el mismo dato. La "vista de solo verificación en Strapi" que
> describe esta fila requiere un plugin/vista de admin a medida que lea del
> Backend API — trabajo que depende de que `funcionales/motor-reservas` y
> `pagos/*` existan primero (siguen en `draft`). Revisar esto al implementar
> esos specs.

## Flujo editorial

Todos los content types usan **Draft & Publish**: un cambio queda en borrador hasta que el Editor lo publica explícitamente.

```
Borrador → Revisión interna → Publicado → (Despublicar si es necesario)
```

## Criterios de aceptación

- **CMS-001:** un Editor de Contenido cambia precio/disponibilidad de una `Experiencia` sin asistencia técnica, y el cambio se refleja en el sitio en menos de 60 segundos (ISR).
- **CMS-002:** un Editor marca un `Ejemplar` como "Vendido" y este deja de mostrarse como disponible en el catálogo público inmediatamente tras publicar.
- **CMS-003:** el Gestor de Reservas ajusta `PoliticaCancelacion.plazos_horas` sin requerir un despliegue nuevo del Backend API — el Backend lee estos valores en tiempo de ejecución al evaluar las guardias de la FSM (ver `pagos/fsm-reserva`).

## Notas técnicas

**Estado de la implementación:** los 9 content types de la tabla (salvo
`Reserva`, ver nota arriba) están creados en Strapi —
`cms/src/api/<content-type>/` (schema + controller/route/service, el mismo
boilerplate que generaría `strapi generate`) y los componentes compartidos
en `cms/src/components/compartido/` (`valor`, `hito`, `redes-sociales`,
`whatsapp`, `ubicacion`, `plazos-cancelacion`). Todos con
`draftAndPublish: true`.

**Permisos públicos:** por defecto el rol "Public" de Strapi no tiene ningún
permiso — el contenido publicado devolvería 403 aunque existiera, el mismo
síntoma que "el content type no existe". `cms/src/index.ts` (`bootstrap`)
habilita `find`/`findOne` para el rol Public en los content types que el
frontend consume sin autenticación, de forma idempotente (verifica antes de
crear, seguro de correr en cada arranque). `PoliticaCancelacion` se dejó
pública a propósito — el texto de la política no es sensible. `Reserva` no
aplica (no existe en Strapi).

**Verificado en vivo** (`docker compose up -d --build cms`, contra la
instancia real, con un registro de prueba creado y borrado después):

- Los 9 schemas cargan sin errores de validación al arrancar Strapi.
- Las migraciones de esquema (tablas + relaciones de componentes) se aplican
  solas al boot — Strapi no requiere archivos de migración manuales para
  esto, a diferencia de Prisma en `backend/`.
- Los permisos públicos quedan otorgados automáticamente en el primer boot
  (log `[cms/content-types] permiso público habilitado: ...` por cada uno).
- La validación de `enumeration` funciona (ej. `categoria` de `GaleriaItem`
  rechaza valores fuera de la lista con 400).
- **Bug real encontrado y corregido:** un populate superficial sobre un
  componente que a su vez contiene otro componente (`Institucional.redes_sociales.whatsapp`)
  no trae el componente anidado — Strapi lo omite sin avisar, no lanza
  error. Se corrigió el populate en
  `frontend/src/lib/cms/institucional.ts` (ver notas técnicas de
  `funcionales/institucional`). Si se agregan más componentes anidados
  dentro de componentes, aplica el mismo cuidado.
- Confirmado extremo a extremo: contenido creado y publicado en Strapi
  apareció correctamente en `/nosotros` (historia, visión, misión, valores,
  hitos, ubicación, botón de WhatsApp con el número real) sin cambios de
  código adicionales — solo el fix de populate de arriba.

**Actualización — `catalogo-genetica` y `catalogo-experiencias`:** ambas
specs ya tienen su propio frontend público (`/genetica`, `/experiencias`),
así que CMS-001 y CMS-002 quedan verificables extremo a extremo en cuanto
haya contenido real publicado. `catalogo-experiencias` sigue en
`en-progreso` (no `implementado`) solo porque falta la lista concreta de
experiencias del cliente — ver sus propias notas técnicas.
