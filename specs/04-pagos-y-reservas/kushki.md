---
id: PAG-001, PAG-002, PAG-003, PAG-004
anchor: pagos/kushki
title: Pago en línea con Kushki
status: draft
domain: pagos
depends_on: [SP-006]
code_paths: ["backend/src/payments/kushki/"]
test_paths: ["backend/src/payments/kushki/kushki.service.spec.ts"]
---

## Descripción

**PAG-001 — Tokenización de tarjeta:** el formulario de tarjeta se renderiza con el SDK/widget de Kushki; los datos de la tarjeta nunca llegan al servidor propio (reduce el alcance de cumplimiento PCI DSS a "SAQ A").

**PAG-002 — Creación del cargo:** el Backend API recibe el token de Kushki y crea el cargo mediante la API de Kushki.

**PAG-003 — Webhook de confirmación:** Kushki notifica de forma asíncrona el resultado final del cargo; el Backend valida la firma del webhook antes de procesar. El evento `PAGO_APROBADO`/`PAGO_RECHAZADO` dispara la transición correspondiente en `pagos/fsm-reserva`.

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
- Validación de firma en cada webhook de Kushki antes de procesar (PAG-003).
