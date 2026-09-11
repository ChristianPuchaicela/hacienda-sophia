---
id: RF-007, RF-008
anchor: funcionales/motor-reservas
title: Motor de reservas y confirmación
status: draft
domain: funcional
depends_on: [SP-005]
code_paths: ["backend/src/reservas/", "frontend/app/experiencias/[slug]/reservar/"]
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
