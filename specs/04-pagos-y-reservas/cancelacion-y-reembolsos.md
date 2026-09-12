---
id: POL-001, POL-002, POL-003, POL-004, POL-005, POL-006, POL-007
anchor: pagos/cancelacion-y-reembolsos
title: Política de cancelación y reembolsos
status: en-progreso
domain: pagos
depends_on: [SP-005, SP-006, SP-007]
code_paths:
  [
    "backend/src/reservas/cancelacion.service.ts",
    "backend/src/reservas/cancelacion.controller.ts",
    "backend/src/reservas/cancelacion.module.ts",
  ]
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

## Nota de implementación

- **`CancelacionService`** vive junto a `ReservasService` pero en su
  propio módulo (`CancelacionModule`): importa `ReservasModule` (reusa
  `aplicarTransicion`/`obtenerPorId`, no duplica la construcción de
  contexto/efectos de la FSM) y `KushkiModule` (para POL-006). Separado
  para evitar un ciclo — `KushkiModule` ya importa `ReservasModule` para
  el webhook, así que `ReservasModule` no puede importar `KushkiModule`
  de vuelta.
- **POL-001/002/003 leídos de Strapi en tiempo de ejecución**, tal como
  pide el criterio de aceptación: `StrapiService.getPoliticaCancelacion()`
  lee el single type `PoliticaCancelacion` (ya existía en Strapi desde
  `cms/content-types`, con sus propios valores por defecto 72h/24h/50%/24h
  en el componente `plazos-cancelacion`). Si Strapi no responde o la
  política no se publicó, se usan esos mismos valores como *fallback* en
  el Backend (con warning) en vez de bloquear todas las cancelaciones.
- **Se agregaron dos transiciones a `reserva.fsm.ts` que no estaban en la
  tabla original de `pagos/fsm-reserva`:** `PENDIENTE_PAGO`/
  `PENDIENTE_VERIFICACION` + `CLIENTE_CANCELA` → `CANCELADA_CLIENTE`, para
  poder cumplir POL-004 (cancelar sin cargo antes de que haya pago
  confirmado). La tabla del spec solo definía `CLIENTE_CANCELA` desde
  `CONFIRMADA`. Documentado también en `fsm-reserva.md`.
- **El umbral de POL-002 (`reembolso_parcial_horas`) ahora es dinámico**
  en la guardia de la FSM (`ReservaContext.umbralReembolsoParcialHoras`,
  por defecto 24 si no se pasa) — antes estaba hardcodeado a `24` en
  `reserva.fsm.ts`.
- **POL-005 (Hacienda cancela):** siempre aplica reembolso 100% —
  la reprogramación "a elección del cliente" no está implementada (no
  existe ningún flujo de "mover la reserva a otra fecha" en ningún spec).
- **POL-006 verificado contra la documentación de Kushki**: `DELETE
  /v1/refund/{ticketNumber}`, con `amount` en el body solo para
  reembolsos parciales (`KushkiService.refund`, en `pagos/kushki`).
  **No se pudo ejecutar en vivo contra el sandbox real** en esta pasada
  (el stack de docker-compose usado para probar no tiene
  `KUSHKI_PRIVATE_MERCHANT_ID` configurado — ver nota de
  `pagos/transferencia-bancaria`/`kushki` sobre ese mismo gap) — sí se
  verificó en vivo que la cadena de llamadas llega correctamente hasta
  ahí (falla exactamente en el chequeo de credenciales, con el ticket y
  el monto parcial correctos) y está cubierto por tests unitarios
  (reembolso total vs parcial, rechazo de Kushki, transferencia manual).
- **POL-007 (transferencia)**: no hay ninguna API bancaria a la que
  llamar — `procesarReembolso` solo loguea el monto a transferir
  manualmente y confirma la transición; el Gestor de Reservas hace la
  transferencia real desde su banco.
- **Gap conocido:** ninguno de los dos endpoints nuevos
  (`POST /reservas/:id/cancelar`, `POST /reservas/:id/procesar-reembolso`)
  tiene control de acceso — mismo gap de auth/RBAC que el resto de los
  endpoints de staff en este proyecto.
- **Verificado en vivo** (Docker, Postgres + Strapi reales): POL-004
  (cancelar sin cargo en `PENDIENTE_PAGO`) y POL-001 (cancelar con >72h,
  100% de reembolso, `REEMBOLSO_PENDIENTE`, motivo registrado)
  funcionaron correctamente contra una reserva real.
