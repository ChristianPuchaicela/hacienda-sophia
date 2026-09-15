---
id: PAG-005, PAG-006, PAG-007, PAG-008
anchor: pagos/transferencia-bancaria
title: Transferencia bancaria con comprobante
status: en-progreso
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

## Nota de implementación

- **PAG-005 (datos bancarios):** el cliente todavía no entregó los datos
  reales de su cuenta bancaria. `backend/src/payments/transferencia/transferencia.config.ts`
  usa placeholders explícitos (`"PENDIENTE"`) vía variables de entorno —
  ver `backend/.env.example` — nunca un banco/cuenta inventado que pudiera
  confundirse con datos reales. La referencia (`HS-<reservaId>`) es
  determinística a partir del id de la reserva, sin necesitar contador propio.
- **PAG-006 (comprobante):** implementado con `multer` (`diskStorage`),
  guardando en `backend/uploads/comprobantes/` (fuera de git). El tipo se
  filtra *antes* de escribir a disco (`fileFilter`); el tamaño se valida
  después (no se puede saber `file.size` hasta terminar de recibir el
  archivo) y, si excede 5MB, se borra el archivo ya escrito — verificado
  en vivo con curl que ni un tipo inválido ni un archivo sobre el límite
  quedan huérfanos en disco.
- **Actualización — `arquitectura/autenticacion-backend`:** el criterio
  "acceso restringido a Gestor de Reservas y Super Admin" ya se cumple.
  Antes de esto, además, ningún endpoint servía los comprobantes por HTTP
  en absoluto (el panel de staff enlazaba a un `/uploads/...` estático
  que nunca existió, un 404 real) — `GET /payments/transferencia/comprobante/:archivo`,
  protegido por login, es el único lugar que lee ese directorio.
- **Actualización — `funcionales/motor-reservas`:** PAG-007/PAG-008 ya
  están conectados. `POST /payments/transferencia/comprobante` dispara
  `COMPROBANTE_SUBIDO` sobre la Reserva real vía `ReservasService`
  (`PENDIENTE_PAGO` → `PENDIENTE_VERIFICACION`, notifica al Gestor); un
  nuevo endpoint `POST /reservas/:id/verificar-comprobante` dispara
  `COMPROBANTE_VERIFICADO`/`COMPROBANTE_RECHAZADO`. El cron de PAG-008
  usa 24h de reloj corrido, no "horas hábiles" (sin calendario de días
  hábiles implementado) — ver nota en `funcionales/motor-reservas`.
  Verificado en vivo (subir comprobante → verificar → `CONFIRMADA` →
  email real de confirmación).
- **Gap conocido — almacenamiento no compartido entre `npm run start:dev` y `docker compose`:** `CARPETA_COMPROBANTES` apunta a `./uploads/comprobantes` relativo al proceso — eso es un directorio del disco del host cuando el Backend corre local, y el volumen nombrado `backend_uploads` (vacío por separado) cuando corre en `docker compose`. Un comprobante subido en un modo no es visible en el otro (`GET /payments/transferencia/comprobante/:archivo` responde 404 aunque el guard de acceso pase bien) — no hay sincronización entre ambos, aunque compartan la misma base de datos Postgres. No es un bug de código, es una consecuencia de mezclar ambos modos en la misma sesión de desarrollo. Ver nota equivalente en `arquitectura/autenticacion-backend`.

## Actualización — auditoría de seguridad (2026-09-14)

Dos gaps encontrados en la validación de PAG-006:

- **Tipo de archivo validado solo por el `mimetype` que declara el
  cliente** (`fileFilter` de multer + `TransferenciaService.validarComprobante`),
  no por el contenido real — un archivo renombrado/relabeled podía pasar
  el filtro. `TransferenciaService.validarComprobante` ahora también
  verifica los primeros bytes del archivo ya escrito a disco (firma JPEG
  `FF D8 FF`, PNG `89 50 4E 47`, PDF `%PDF`) contra el `mimetype`
  declarado — si no coinciden, se rechaza igual que un tipo no permitido
  (mismo camino de limpieza del archivo huérfano que ya existía para el
  caso de tamaño excedido).
- **`GET /payments/transferencia/comprobante/:archivo` no fijaba
  `Content-Disposition`** — el navegador del Gestor de Reservas podía
  renderizar el archivo inline en vez de descargarlo, lo que agravaba el
  punto anterior (un archivo malicioso disfrazado de PDF/imagen se abriría
  directamente). Ahora `descargarComprobante` sirve el `StreamableFile`
  con `Content-Type: application/octet-stream` y `Content-Disposition:
  attachment; filename="..."` explícitos, sin importar el tipo real del
  archivo.
