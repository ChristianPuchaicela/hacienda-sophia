---
id: PAG-005, PAG-006, PAG-007, PAG-008
anchor: pagos/transferencia-bancaria
title: Transferencia bancaria con comprobante
status: draft
domain: pagos
depends_on: [SP-007]
code_paths: ["backend/src/payments/transferencia/"]
test_paths: ["backend/src/payments/transferencia/transferencia.service.spec.ts"]
---

## Descripción

**PAG-005 — Datos bancarios:** al elegir "Transferencia", el cliente ve los datos de la cuenta bancaria de Hacienda Sophia y el monto exacto a transferir, con un número de referencia único de la reserva.

**PAG-006 — Carga de comprobante:** el cliente sube un archivo (JPG, PNG o PDF, máx. 5 MB).

**PAG-007 — Verificación manual:** la reserva queda en `PENDIENTE_VERIFICACION`. El Gestor de Reservas revisa el comprobante y dispara `COMPROBANTE_VERIFICADO` o `COMPROBANTE_RECHAZADO` (ver `pagos/fsm-reserva`).

**PAG-008 — SLA de verificación:** el comprobante debe revisarse dentro de 24 horas hábiles. Si se supera el plazo (definido en `PoliticaCancelacion.plazos_horas`), un job dispara `TIEMPO_EXPIRADO` y libera el cupo.

## Criterios de aceptación

- Si el archivo excede el tamaño o formato permitido, se rechaza con un mensaje claro antes de intentar subirlo (validación en el cliente).
- Comprobantes almacenados con acceso restringido (solo roles Gestor de Reservas y Super Admin).
