---
id: PAG-001, PAG-002, PAG-003, PAG-004
anchor: pagos/kushki
title: Pago en línea con Kushki
status: implementado
domain: pagos
depends_on: [SP-006, arquitectura/rate-limiting, arquitectura/observabilidad-pagos]
code_paths:
  [
    "backend/src/payments/kushki/",
    "frontend/src/components/pagos/",
    "frontend/src/lib/pagos/",
  ]
test_paths:
  [
    "backend/src/payments/kushki/kushki.service.spec.ts",
    "backend/src/payments/kushki/kushki.controller.spec.ts",
  ]
---

## Nota de implementación — ambiente de pruebas (sandbox)

El cliente aún no ha entregado las credenciales reales de su comercio Kushki.
Mientras tanto, el desarrollo y las pruebas usan el **ambiente UAT (sandbox)
público de Kushki** (`https://api-uat.kushkipagos.com`), con llaves de prueba
propias del ambiente de desarrollo (no del comercio del cliente). Esto permite
implementar y probar PAG-001..004 de punta a punta sin bloquear el proyecto.

- Las credenciales de sandbox se configuran vía variables de entorno
  (`KUSHKI_PUBLIC_MERCHANT_ID`, `KUSHKI_PRIVATE_MERCHANT_ID`, `KUSHKI_ENV`),
  nunca hardcodeadas — ver `backend/.env.example`.
- Kushki entrega tarjetas de prueba documentadas (aprobadas/rechazadas) para
  validar ambos criterios de aceptación (pago aprobado y pago rechazado).
- Cuando el cliente entregue sus credenciales de producción, el cambio es
  **solo de configuración** (variables de entorno + `KUSHKI_ENV=production`),
  sin tocar `backend/src/payments/kushki/`.
- El webhook de confirmación (PAG-003) se registra directamente en cada
  petición de cargo (`webhooks[]` en `POST /card/v1/charges`), con un header
  propio (`X-Hacienda-Webhook-Secret`) que Kushki reenvía sin modificar en
  cada notificación — verificado contra la documentación oficial de Kushki.
  Kushki **no firma este webhook por HMAC** (a diferencia de otros
  proveedores); la verificación es una comparación directa de ese header.
  En local, `KUSHKI_WEBHOOK_CALLBACK_URL` necesita una URL pública (túnel
  ngrok/cloudflared) para que Kushki pueda llamarla.
- El widget de tarjeta (PAG-001) usa `@kushki/js-sdk` "Hosted Fields": los
  campos se renderizan en iframes servidos por Kushki
  (`frontend/src/components/pagos/kushki-card-form.tsx`), no en inputs
  propios — de ahí el alcance PCI DSS "SAQ A". Probado de punta a punta
  contra el sandbox real (`/pagos/prueba`): tokenización, cargo aprobado
  con ticket real de Kushki, y manejo de error/rechazo. Requiere
  `NEXT_PUBLIC_KUSHKI_PUBLIC_MERCHANT_ID` (frontend) y CORS habilitado en
  el backend (`FRONTEND_URL`) para que el navegador pueda llamar
  directamente a `/payments/kushki/charge`.
- **Actualización — `funcionales/motor-reservas`:** ahora que existe la
  Reserva persistida, `KushkiController.createCharge` ya no confía en el
  `amountCents` que manda el frontend: si `reservaId` corresponde a una
  Reserva real, usa `reserva.montoCentavos` (el monto calculado en el
  servidor al crearla) e ignora/loguea si no coinciden. El webhook
  también quedó conectado a `ReservasService.marcarPagoAprobado/Rechazado`
  — **sin verificar en vivo la forma exacta del payload** que Kushki
  manda en el webhook (no encontré esa confirmación en su documentación);
  probar con un webhook real de sandbox y ajustar el parseo de
  `metadata.reservaId`/`event` en `kushki.controller.ts` si hace falta.
- **Actualización — `pagos/cancelacion-y-reembolsos` (POL-006):**
  `KushkiService.refund(ticketNumber, amountCentsParcial?)` — verificado
  contra la documentación oficial: `DELETE /v1/refund/{ticketNumber}`,
  header `Private-Merchant-Id`, `amount` en el body solo para reembolsos
  parciales (sin body = reembolso total). Kushki solo permite **un**
  reembolso parcial por transacción en Ecuador.

## Descripción

**PAG-001 — Tokenización de tarjeta:** el formulario de tarjeta se renderiza con el SDK/widget de Kushki; los datos de la tarjeta nunca llegan al servidor propio (reduce el alcance de cumplimiento PCI DSS a "SAQ A").

**PAG-002 — Creación del cargo:** el Backend API recibe el token de Kushki y crea el cargo mediante la API de Kushki.

**PAG-003 — Webhook de confirmación:** Kushki notifica de forma asíncrona el resultado final del cargo mediante un header propio que el Backend valida antes de procesar (ver nota de implementación). El evento `PAGO_APROBADO`/`PAGO_RECHAZADO` dispara la transición correspondiente en `pagos/fsm-reserva`.

**PAG-004 — Moneda:** todos los montos se manejan en USD. No se requiere conversión de divisas.

## Criterios de aceptación (Gherkin)

```
Dado que el cliente ingresó datos de tarjeta válidos
Cuando confirma el pago
Entonces el Backend API crea el cargo en Kushki y espera la respuesta antes de mostrar confirmación al cliente

Dado que Kushki rechaza el cargo (fondos insuficientes, tarjeta inválida)
Cuando el cliente ve el resultado
Entonces se muestra un mensaje de error claro y se permite reintentar sin perder los datos de la reserva

Dado que ya existe un intento de cobro en curso o resuelto para una reserva
Cuando llega un segundo request de POST /payments/kushki/charge para esa misma reserva
Entonces el Backend rechaza el segundo request (409) sin llamar a Kushki — nunca se genera un doble cargo real

Dado que Kushki reintenta la entrega de un webhook ya procesado (mismo ticketNumber + evento)
Cuando ese webhook duplicado llega al Backend
Entonces se responde 200 sin volver a aplicar la transición ni disparar el efecto secundario (ej. no se reenvía el email de confirmación)
```

## Seguridad

- No se almacena ningún dato de tarjeta en la base de datos propia (PAG-001 lo garantiza estructuralmente).
- Validación del header secreto en cada webhook de Kushki antes de procesar (PAG-003).
- `POST /payments/kushki/charge` y `POST /payments/kushki/webhook` tienen
  rate limiting propio — ver `arquitectura/rate-limiting`.

## Gap detectado y plan de cierre (concurrencia/idempotencia/observabilidad)

Auditoría posterior a la implementación inicial encontró que ningún
mecanismo impedía un doble cobro real ni un webhook duplicado. Plan
acordado con el usuario:

- **Idempotencia del cobro — cerrado.** Nuevo método
  `ReservasService.reservarIntentoDeCobro(reservaId)`: reutiliza la
  columna `version` de `Reserva` (ver `pagos/fsm-reserva`) como mutex
  barato — un único `updateMany({ where: { id, estado: 'PENDIENTE_PAGO', version },
  data: { version: { increment: 1 } } })` cubre a la vez la guardia de
  estado ("¿sigue pendiente de pago?") y el mutex de concurrencia ("¿ya
  hay otro intento en curso?") sin dos pasos separados que dejarían su
  propia carrera. Si afecta 0 filas, lanza `ConflictException` (409).
  `KushkiController.createCharge` lo llama **antes** de invocar
  `KushkiService.createCharge` — un segundo request concurrente para la
  misma reserva nunca llega a golpear la API de Kushki. A propósito no
  toca `estado` (solo `version`): un cargo rechazado síncronamente por
  Kushki deja la reserva en `PENDIENTE_PAGO`, así que un reintento
  legítimo del cliente (distinta tarjeta, por ejemplo) sigue funcionando
  — sale de una lectura fresca con la `version` ya incrementada por el
  intento anterior, no es una segunda llamada concurrente. La página de
  prueba manual (`reservaId: "prueba-manual"`, sin Reserva real) sigue
  sin pasar por este guardia, igual que ya no pasaba por la validación de
  monto — no hay nada contra qué reservar. Verificado con tests
  (`kushki.controller.spec.ts`): el guardia corre antes que el cargo
  real, un `ConflictException` del guardia nunca llega a llamar a
  `KushkiService.createCharge`, y la página de prueba sigue intacta. **No
  confirmé si la API de Kushki acepta un idempotency-key propio en
  `POST /card/v1/charges`** — si lo soporta, sería una segunda capa de
  defensa del lado de ellos; el guardia de acá es la defensa real porque
  es la única que controlamos.
- **Dedup de webhooks — cerrado.** Tabla `WebhookEvento` (Prisma) con
  `@@unique([proveedor, ticketNumber, evento])`. `KushkiController.handleWebhook`
  intenta un `create` ANTES de aplicar cualquier transición; si choca con
  esa restricción única (`P2002`), es una entrega repetida de un webhook
  ya procesado (Kushki reintenta si no recibe 200) → responde 200 sin
  reaplicar la transición ni repetir el efecto secundario (ej. no
  reenvía el email de confirmación). Mismo mecanismo cubre la auditoría
  de `arquitectura/observabilidad-pagos` — el `payloadCrudo` y el
  `resultado` (`aplicado`/`invalido`/`error` de la **primera** entrega)
  quedan en la misma fila.
  - **Ajuste al implementar:** el spec original mencionaba un resultado
    `duplicado`, pero el `@@unique` por diseño impide que exista una
    segunda fila para el mismo `ticketNumber`+`evento` — no hay dónde
    guardar ese resultado por separado. Se reemplazó por un contador
    `vecesRecibido` (`Int @default(1)`) sobre la fila original: cada
    choque contra el `@@unique` lo incrementa (`updateMany` con
    `increment`, no un `SELECT` previo) en vez de perderse. Verificado en
    vivo contra Postgres real: 3 entregas idénticas del mismo webhook →
    una sola fila, `vecesRecibido = 3`.
  - Un webhook que ni pasa la verificación del header también se audita
    (`resultado: 'invalido'`) — permite ver un patrón de intentos con
    secreto incorrecto, no solo los legítimos.
  - Verificado con tests (`kushki.controller.spec.ts`): entrega aplicada
    una vez, entrega duplicada no reaplica y sí incrementa
    `vecesRecibido`, fallo interno al aplicar la transición queda
    `resultado: 'error'` en vez de morir solo en el log, webhook sin
    `metadata.reservaId` también queda auditado.
- **Rate limiting — cerrado.** Ver `arquitectura/rate-limiting` para el
  detalle completo (diseño, límites, bug de instalación encontrado y
  corregido). `POST /payments/kushki/charge` (10/60s) y
  `POST /payments/kushki/webhook` (30/60s) tienen su propio `@Throttle`,
  más estricto que el límite global de la app (60/60s).

Con esto, los 5 puntos de la auditoría (concurrencia, idempotencia,
webhooks, rate limiting, observabilidad) quedan cerrados para el flujo de
Kushki — ver también `pagos/fsm-reserva` (optimistic locking, comparte el
mismo mecanismo de `version`) y `arquitectura/autenticacion-backend`
(rate limiting de `/auth/login`).
