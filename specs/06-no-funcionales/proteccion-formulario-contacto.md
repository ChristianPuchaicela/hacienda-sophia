---
id: NFR-004
anchor: no-funcionales/proteccion-formulario-contacto
title: Protección anti-spam del formulario de contacto
status: implementado
domain: no-funcional
depends_on: [funcionales/institucional]
code_paths: ["frontend/src/app/contacto/actions.ts", "frontend/src/components/contacto/contacto-form.tsx"]
test_paths: []
---

## Descripción

Auditoría 2026-09-16 (checklist de producción/SEO): el formulario de contacto
ya tenía validación de campos (`funcionales/institucional`,
`no-funcionales/rendimiento-seo-seguridad`) pero ninguna defensa contra envíos
automatizados. A diferencia del resto de endpoints sensibles del proyecto
(`arquitectura/rate-limiting`, en el Backend NestJS), este formulario se
procesa en un **Server Action de Next.js** — no pasa por el Backend API, así
que el rate limiting de ahí no aplica acá.

## Historia de usuario

*Como responsable del sitio, quiero que el formulario de contacto no pueda
ser abusado por bots, para no llenar los logs del servidor (ni, cuando exista
un canal real de entrega) el correo/CRM con spam.*

## Criterios de aceptación

- Un campo honeypot invisible para una persona real descarta el envío sin
  revelarle al bot que fue detectado (responde como éxito).
- Un límite de envíos por IP en una ventana de tiempo evita ráfagas de envíos
  automatizados, sin bloquear el uso legítimo normal de una persona.
- La protección corre en el servidor (dentro del propio Server Action), no
  solo en el navegador — un request armado a mano y enviado directo también
  queda sujeto a ambas defensas.

## Notas técnicas

- **Honeypot**: `contacto-form.tsx` agrega un campo `sitio_web` fuera de
  pantalla (`position: absolute; left: -9999px`, `aria-hidden`, `tabIndex={-1}`,
  nunca `display:none` — algunos bots sí respetan ese caso). `actions.ts`
  descarta el envío si viene con contenido, respondiendo éxito igual (no
  delatar la detección).
- **Rate limit**: `Map<ip, timestamps[]>` en memoria del propio proceso de
  Next.js — 3 envíos por IP cada 10 minutos. Mismo criterio de
  `arquitectura/rate-limiting` (sin Redis, alcanza para esta escala de
  tráfico y para un solo proceso Node vía docker-compose); si el Frontend
  llega a escalar a múltiples instancias, este límite por IP dejaría de ser
  preciso — mismo gap futuro ya anotado ahí, no bloqueante ahora.
- La IP se lee de `x-forwarded-for` (Nginx ya lo setea, ver
  `infra/nginx/hacienda-sophia.conf`) — sin ese header (ej. acceso directo
  sin proxy en desarrollo local) cae a la cadena `"desconocida"`, que
  agrupa a todos esos requests bajo una sola clave (aceptable: no hay
  proxy real que perder en desarrollo).
- No se agregó ninguna dependencia nueva (nada de `express-rate-limit`,
  captcha de terceros, etc.) — el volumen de tráfico de este sitio no lo
  justifica y ya existe un patrón equivalente probado en el Backend.
