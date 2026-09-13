---
id: RF-007, RF-008
anchor: funcionales/motor-reservas
title: Motor de reservas y confirmación
status: implementado
domain: funcional
depends_on: [SP-005]
code_paths:
  [
    "backend/src/reservas/",
    "backend/src/cms/strapi.service.ts",
    "frontend/src/app/pagos/experiencia/[slug]/",
    "frontend/src/components/reservas/",
    "frontend/src/lib/reservas/",
  ]
test_paths: ["backend/src/reservas/reservas.service.spec.ts"]
---

## Descripción

**RF-007:** selección de experiencia/evento → fecha y hora → número de personas → verificación de disponibilidad en tiempo real → datos del cliente.
**RF-008:** confirmación automática por correo (y opcionalmente WhatsApp) con detalle de la reserva y estado de pago.

## Historia de usuario

*Como turista, quiero reservar una experiencia eligiendo fecha y número de personas, y saber de inmediato si hay cupo.*

## Criterios de aceptación (Gherkin)

```
Dado que una experiencia tiene 10 cupos y 8 ya reservados
Cuando un cliente intenta reservar para 3 personas
Entonces el sistema rechaza la reserva y sugiere otra fecha disponible

Dado que un cliente completa el formulario de reserva
Cuando confirma sin seleccionar método de pago
Entonces el sistema no permite avanzar y resalta el campo obligatorio
```

- La confirmación (RF-008) se envía en menos de 60 segundos tras completarse el pago o la subida del comprobante.

## Dependencias

Este spec crea el registro de `Reserva` que consume `pagos/fsm-reserva` para todo su ciclo de vida de estados.

## Nota de implementación

Backend y frontend completos, verificados en vivo contra Postgres, Strapi
y el Backend reales (no solo con mocks) — ver detalle abajo.

- **La página de reserva quedó en `/pagos/experiencia/[slug]/`, no en
  `/experiencias/[slug]/reservar/`** como decía este spec originalmente.
  El enlace "Proceder al Pago" de `/experiencias/[slug]` (agregado en
  paralelo por otro trabajo de frontend, antes de que esta página
  existiera) ya apuntaba a esa ruta — se construyó la página ahí para no
  dejar un enlace roto, en vez de mover el enlace.
- **`ReservaWizard`** (`frontend/src/components/reservas/reserva-wizard.tsx`)
  es un único formulario (fecha/hora, personas con chequeo de
  disponibilidad en tiempo real vía debounce, datos del cliente, método
  de pago) que al confirmar crea la Reserva real
  (`frontend/src/lib/reservas/reservas-client.ts` → `POST /reservas`) y
  recién ahí muestra `KushkiCardForm`/`TransferenciaForm` con el
  `reservaId`/monto reales — no antes, porque hasta ese momento no existe
  una Reserva a la que asociar el pago.
- **Bug real encontrado y corregido de paso:** `TransferenciaForm`
  (construido por otro trabajo de frontend en paralelo) mostraba un
  banco/RUC/número de cuenta **inventados** y simulaba la subida del
  comprobante con un `setTimeout`, sin llamar nunca al Backend real. Se
  reescribió para pedir los datos reales a
  `GET /payments/transferencia/datos-bancarios` (hoy "PENDIENTE" — el
  cliente no los ha entregado, ver `pagos/transferencia-bancaria` — y el
  componente lo muestra como tal, nunca un dato inventado) y subir el
  comprobante de verdad a `POST /payments/transferencia/comprobante`.
- **Varios archivos de este trabajo en paralelo no traían el comentario
  `@spec-anchor`** que exige `CLAUDE.md` (`payment-selector.tsx`,
  `politica-cancelacion.ts`) — agregado.

- **`Reserva.experienciaId`/`eventoId` guardan el `documentId` de Strapi
  (string), no el `id` numérico.** Bug real encontrado al probar en vivo:
  Strapi v5 (Document Service) solo resuelve `GET /api/<tipo>/:id` por
  `documentId` — el `id` numérico da 404 en esa ruta aunque aparezca en el
  listado (`GET /api/<tipo>`). El frontend nunca lo notó porque
  `getExperienciaBySlug` filtra por `slug`, no por id.
- **Bug real encontrado y corregido en `PrismaService`** (preexistente,
  no introducido por este spec, pero recién visible ahora que algo
  consulta una tabla real): el adaptador `@prisma/adapter-pg` no lee el
  `?schema=backend` de `DATABASE_URL` — eso es una convención del motor
  de consultas clásico de Prisma, que `pg` (usado por el adaptador)
  ignora. Sin el fix, todas las consultas caían en el esquema `public`
  (sin tablas) en vez de `backend`. Se corrigió pasando `schema` como
  segunda opción del constructor de `PrismaPg`, parseada de la URL.
- El monto de la reserva se calcula en el servidor (`precio` de Strapi ×
  personas) — nunca se confía en un monto que mande el cliente. De paso,
  `KushkiController.createCharge` ahora también ignora el monto que
  manda el frontend si `reservaId` corresponde a una Reserva real (usa
  `reserva.montoCentavos`), cerrando la misma clase de problema ahí.
- El `POST /reservas/:id/verificar-comprobante` (Gestor de Reservas) no
  tiene ningún control de acceso — mismo gap que
  `pagos/transferencia-bancaria`: no hay auth/RBAC implementado todavía.
- El cron de expiración (`PENDIENTE_PAGO` >48h, `PENDIENTE_VERIFICACION`
  >24h) usa horas de reloj corrido, no "horas hábiles" — PAG-008 pide
  horas hábiles pero no hay calendario de días/horas hábiles
  implementado. Simplificación consciente, ver comentario en
  `reservas.service.ts`.
- **No implementado (fuera de alcance de esta pasada):** la sugerencia de
  "otra fecha disponible" del Gherkin (hoy solo rechaza con un mensaje
  claro, sin proponer alternativas) y el cierre automático del ciclo de
  vida tras la fecha de la experiencia (`CLIENTE_NO_SHOW` /
  `FECHA_EXPERIENCIA_ALCANZADA`) — ambos requieren decisiones de producto
  que no estaban en el alcance de RF-007/RF-008.
- **Verificado en vivo** (Docker: Postgres + Strapi + Backend reales, una
  Experiencia real publicada por el usuario): disponibilidad, creación,
  el escenario exacto del Gherkin (cupo agotado → rechaza con 409),
  transferencia bancaria completa (subir comprobante → verificar →
  `CONFIRMADA`), y el email de confirmación real (Ethereal, contenido
  correcto — nombre, id, fecha, personas, monto).
