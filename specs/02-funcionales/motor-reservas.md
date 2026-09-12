---
id: RF-007, RF-008
anchor: funcionales/motor-reservas
title: Motor de reservas y confirmación
status: en-progreso
domain: funcional
depends_on: [SP-005]
code_paths:
  [
    "backend/src/reservas/",
    "backend/src/cms/strapi.service.ts",
    "frontend/src/app/experiencias/[slug]/reservar/",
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

Implementado el Backend completo (`ReservasService`/`ReservasController` +
`StrapiService`), verificado en vivo contra Postgres y Strapi reales (no
solo con mocks) — ver detalle abajo. **Falta la página de reserva del
frontend** (`/experiencias/[slug]/reservar/`), que sigue sin código.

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
