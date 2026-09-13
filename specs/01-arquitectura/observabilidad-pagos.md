---
id: N/A
anchor: arquitectura/observabilidad-pagos
title: Observabilidad del flujo de pagos
status: implementado
domain: arquitectura
depends_on: [pagos/kushki, pagos/fsm-reserva]
code_paths: ["backend/src/payments/kushki/kushki.controller.ts", "backend/prisma/schema.prisma"]
test_paths: ["backend/src/payments/kushki/kushki.controller.spec.ts"]
---

## Descripción

Hoy el único rastro de lo que pasa con un pago (cargo creado, webhook
recibido, transición aplicada o rechazada) es el `Logger` nativo de Nest
escribiendo a stdout del contenedor — efímero, sin estructura, sin forma
de correlacionar "se cobró en Kushki" con "se reflejó en la Reserva". Si
un pago queda en un estado inconsistente (cobrado pero no confirmado, o
viceversa), no hay manera de reconstruir qué pasó salvo que el log del
contenedor todavía exista.

Este spec cubre una auditoría mínima y **autohospedada** (sin depender de
un servicio externo de pago) del flujo de pagos — no un sistema de
observabilidad general del Backend.

## Historia de usuario

*Como Gestor de Reservas o responsable técnico, quiero poder consultar
qué pasó con un webhook de pago específico (se aplicó, se ignoró por
duplicado, o falló), para poder investigar un pago en disputa sin
depender de que el log del contenedor todavía exista.*

## Criterios de aceptación

- Todo webhook de Kushki recibido queda persistido (payload crudo +
  resultado) en la base de datos propia, sobreviva o no el contenedor.
- El resultado de la **primera** entrega de cada webhook es uno de:
  `aplicado`, `invalido` (secreto incorrecto) o `error` (la transición
  falló por otra razón) — consultable sin tener que parsear logs. Una
  entrega repetida del mismo webhook no genera un resultado propio (el
  `@@unique` de `pagos/kushki` impide una segunda fila) — queda contada
  en `vecesRecibido` sobre la fila original.
- Un fallo al aplicar la transición de un webhook ya no muere solo en un
  `console.error`/`Logger.error` — queda reflejado en el registro
  persistido con `resultado: 'error'`.

## Notas técnicas

- Comparte la tabla `WebhookEvento` con `pagos/kushki` (la misma tabla
  que resuelve el dedup de webhooks ahí — ver ese spec) — un mismo
  mecanismo cubre auditoría y deduplicación, no son dos piezas separadas.
- **Ajuste al implementar:** el criterio original prometía un resultado
  `duplicado` propio por entrega repetida — no es posible con el
  `@@unique([proveedor, ticketNumber, evento])` que hace el dedup real
  (Postgres no permite una segunda fila para esa combinación). Se
  reemplazó por `vecesRecibido Int @default(1)`, incrementado sobre la
  fila original en cada choque contra esa restricción — sigue siendo
  visible que un webhook se reintentó, solo que como contador en vez de
  como fila separada. Verificado en vivo contra Postgres real: 3 entregas
  idénticas → una sola fila, `vecesRecibido = 3`.
- **Explícitamente fuera de alcance de esta pasada** (para no confundir
  "mínimo funcionando" con "observabilidad completa"):
  - Integración con un APM o servicio externo (Sentry, Datadog, etc.).
  - Alertas automáticas (email/Slack) ante un `resultado: 'error'` — hoy
    solo queda consultable, no notifica proactivamente.
  - Un panel en el staff (`frontend/src/app/staff/`) para ver
    `WebhookEvento` — se puede consultar por ahora directamente en la
    base de datos (`psql`) o agregar un endpoint de solo lectura simple
    si hace falta seguido.
  - Logging estructurado (JSON) de toda la app — este spec solo cubre el
    flujo de pagos, no un reemplazo general del `Logger` de Nest.
