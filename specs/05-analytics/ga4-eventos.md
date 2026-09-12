---
id: ANL-001, ANL-002, ANL-003
anchor: analytics/ga4-eventos
title: Analytics — Google Analytics 4
status: implementado
domain: analytics
depends_on: [SP-009, SP-004, SP-005]
code_paths: ["frontend/src/lib/analytics/", "frontend/src/components/analytics/"]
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

**`trackEvent`** (`frontend/src/lib/analytics/track.ts`) es el único punto
por el que pasan todos los eventos — `window.dataLayer.push(...)`. Ya
conectado en: `social_click`/`whatsapp_click` (header, footer, botón de
WhatsApp — `funcionales/redes-sociales`/`funcionales/institucional`),
`gallery_view`/`share` (lightbox de galería — `funcionales/galeria`),
`view_experience` (ficha de ejemplar — `funcionales/catalogo-genetica` — y
ficha de experiencia — `funcionales/catalogo-experiencias`),
`generate_lead` (envío exitoso del formulario de contacto —
`funcionales/institucional`). `begin_checkout`, `select_payment_method`,
`purchase` y `cancel_reservation` quedan sin conectar todavía porque no
existe ninguna página de reservas/pagos donde dispararlos
(`funcionales/motor-reservas` y `pagos/*` siguen en `draft`) — conectarlos
ahí cuando se implementen esos specs.

**ANL-003 (Consent Mode) — implementado y verificado en navegador:**
`ConsentDefaultScript` (`frontend/src/components/analytics/`, `next/script`
con `strategy="beforeInteractive"`, montado como primer hijo de `<body>` en
el layout raíz) empuja el default oficial de Consent Mode v2
(`ad_storage`/`ad_user_data`/`ad_personalization`/`analytics_storage`, todos
`"denied"`) al `dataLayer` antes de que corra cualquier otro script —
confirmado con `window.dataLayer` recién cargada la página. `CookieConsentBanner`
(usa `useSyncExternalStore` para leer `localStorage` sin parpadeo de
hidratación — un `useEffect` + `setState` directo dispara el lint
`react-hooks/set-state-in-effect`) llama `updateConsent()` cuando la persona
elige, lo que empuja `consent update` y persiste la elección — confirmado
que en la siguiente carga el *default* ya sale en `"granted"` para quien ya
aceptó, sin volver a mostrar el banner.

**ANL-002 (GTM) — la infraestructura está lista, falta la cuenta real:**
`GoogleTagManagerLoader` (usa el componente oficial `@next/third-parties/google`)
solo renderiza `<GoogleTagManager gtmId={...} />` si `NEXT_PUBLIC_GTM_ID`
está configurado (ver `frontend/.env.example`) — un ID de contenedor de
Google Tag Manager es una credencial de una cuenta real que este proyecto
no tiene. Que los tags *dentro* del contenedor (ej. la Configuration Tag de
GA4) realmente respeten las señales de consentimiento de arriba es, además,
una configuración del propio contenedor (Additional Consent Checks) — eso
también requiere la cuenta real, no se puede resolver en código.

**ANL-001 (marcar `purchase`/`generate_lead` como conversión) — no es
código:** esa marca se hace en la consola de administración de GA4 (Admin →
Eventos → "Marcar como conversión"), sobre una propiedad de GA4 real. No
hay nada que implementar acá; queda como paso manual pendiente para quien
tenga acceso a esa cuenta.
