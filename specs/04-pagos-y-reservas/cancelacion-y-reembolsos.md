---
id: POL-001, POL-002, POL-003, POL-004, POL-005, POL-006, POL-007
anchor: pagos/cancelacion-y-reembolsos
title: Política de cancelación y reembolsos
status: draft
domain: pagos
depends_on: [SP-005, SP-006, SP-007]
code_paths: ["backend/src/reservas/cancelacion.service.ts"]
test_paths: ["backend/src/reservas/cancelacion.service.spec.ts"]
---

## Descripción

Política configurable por defecto (editable vía CMS, content type `PoliticaCancelacion`, sin requerir despliegue nuevo — ver `cms/content-types`, CMS-003).

| ID | Regla |
|---|---|
| POL-001 | Cancelación con **más de 72 horas** de anticipación: reembolso del **100%**. |
| POL-002 | Cancelación entre **72 y 24 horas** antes: reembolso del **50%**. |
| POL-003 | Cancelación con **menos de 24 horas**, o inasistencia (`CLIENTE_NO_SHOW`): **sin reembolso**. |
| POL-004 | Reserva en `PENDIENTE_PAGO` o `PENDIENTE_VERIFICACION` (sin pago confirmado): cancelable **sin cargo** en cualquier momento. |
| POL-005 | Si Hacienda Sophia cancela la experiencia (fuerza mayor, clima, cupo mínimo no alcanzado): reembolso del **100%** o reprogramación sin costo, a elección del cliente. |
| POL-006 | Reembolsos de pagos con Kushki: vía API de reembolsos de Kushki, a la misma tarjeta, 5-10 días hábiles. |
| POL-007 | Reembolsos de transferencia ya verificada: manual, vía transferencia a la cuenta de origen, 5-10 días hábiles. |

## Criterios de aceptación

- El servicio de cancelación consulta `PoliticaCancelacion.plazos_horas` en tiempo de ejecución (no hardcodea 72h/24h) antes de calcular el porcentaje de reembolso.
- Toda cancelación queda registrada con el motivo (`CLIENTE_CANCELA` / `HACIENDA_CANCELA`) y el porcentaje de reembolso aplicado, para auditoría.

## Pendiente

Los plazos (72h, 24h, 5-10 días hábiles) son la propuesta inicial de trabajo — confirmar con el cliente antes de marcar `status: aprobado`.
