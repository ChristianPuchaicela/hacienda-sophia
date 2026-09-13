---
id: PAG-001, PAG-002, PAG-003, PAG-004
anchor: pagos/kushki
title: Pago en línea con Kushki
status: implementado
domain: pagos
depends_on: [SP-006]
code_paths:
  [
    "backend/src/payments/kushki/",
    "frontend/src/components/pagos/",
    "frontend/src/lib/pagos/",
  ]
test_paths: ["backend/src/payments/kushki/kushki.service.spec.ts"]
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
```

## Seguridad

- No se almacena ningún dato de tarjeta en la base de datos propia (PAG-001 lo garantiza estructuralmente).
- Validación del header secreto en cada webhook de Kushki antes de procesar (PAG-003).
