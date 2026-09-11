---
id: ANL-001, ANL-002, ANL-003
anchor: analytics/ga4-eventos
title: Analytics — Google Analytics 4
status: draft
domain: analytics
depends_on: [SP-009, SP-004, SP-005]
code_paths: ["frontend/lib/analytics/"]
test_paths: []
---

## Descripción

Registrar estadísticas de visitas (SP-009) y medir el impacto de redes sociales (SP-004) y del embudo de reservas (SP-005 a SP-007).

## Eventos personalizados

| Evento | Disparador | Parámetros clave |
|---|---|---|
| `view_experience` | Se abre la ficha de una experiencia o ejemplar | `item_id`, `item_name`, `item_category` |
| `generate_lead` | Envío del formulario de contacto | `form_name` |
| `whatsapp_click` | Clic en el botón de WhatsApp | `page_location` |
| `social_click` | Clic en enlace de Instagram/TikTok | `platform` |
| `gallery_view` | Imagen ampliada en galería | `category`, `year` |
| `begin_checkout` | Inicio del flujo de reserva | `item_id`, `value`, `currency` |
| `select_payment_method` | Elección de Kushki o Transferencia | `payment_method` |
| `purchase` (conversión) | Reserva confirmada | `transaction_id`, `value`, `currency`, `payment_method` |
| `cancel_reservation` | Cliente cancela una reserva confirmada | `transaction_id`, `refund_percentage` |

## Criterios de aceptación

- **ANL-001:** `purchase` y `generate_lead` están marcados como eventos de conversión en GA4.
- **ANL-002:** implementación vía Google Tag Manager (no gtag.js embebido directamente), para que marketing ajuste eventos sin depender de un despliegue.
- **ANL-003:** Consent Mode activo — ningún dato granular se envía antes de aceptar el aviso de cookies.

## Notas técnicas

**Seam parcial ya implementado (al construir `funcionales/redes-sociales`):**
`frontend/src/lib/analytics/track.ts` expone `trackEvent(event, params)`, que
hace `window.dataLayer.push(...)` si existe, o solo loguea en consola en
desarrollo si no. Ya está conectado en los puntos de disparo de
`social_click`, `whatsapp_click`, `gallery_view` y `share`. Sigue pendiente
lo que de verdad hace `implementado` a este spec: instalar el contenedor de
Google Tag Manager (ANL-002) y el banner de consentimiento / Consent Mode
(ANL-003) — sin eso, `trackEvent` no envía nada a GA4 todavía.
