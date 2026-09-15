---
id: N/A
anchor: arquitectura/rate-limiting
title: Rate limiting del Backend API
status: implementado
domain: arquitectura
depends_on: [arquitectura/backend-api-eleccion, arquitectura/autenticacion-backend, pagos/kushki]
code_paths:
  [
    "backend/src/app.module.ts",
    "backend/src/auth/auth.controller.ts",
    "backend/src/payments/kushki/kushki.controller.ts",
    "backend/src/reservas/reservas.controller.ts",
    "backend/src/reservas/cancelacion.controller.ts",
  ]
test_paths: []
---

## Descripción

El Backend API no tiene ningún límite de tasa de requests — ni global ni
por endpoint. Tres endpoints en particular quedan expuestos a abuso sin
ningún costo para el atacante:

- `POST /auth/login` — fuerza bruta de contraseña (no hay bloqueo de
  cuenta ni captcha, ver `arquitectura/autenticacion-backend`).
- `POST /payments/kushki/charge` — público por diseño (el navegador lo
  llama directo, ver `pagos/kushki`); sin límite, es una vía para generar
  costo/abuso contra la relación con Kushki o simplemente saturar el
  Backend.
- `POST /payments/kushki/webhook` — autenticado por un secreto estático
  en un header (`X-Hacienda-Webhook-Secret`, comparado con
  `timingSafeEqual`); sin límite de tasa, nada impide intentar adivinarlo
  por fuerza bruta (la comparación en tiempo constante evita timing
  attacks, no ataques de volumen).

## Historia de usuario

*Como responsable del Backend, quiero que los endpoints sensibles tengan
un límite de requests por IP, para que un intento de fuerza bruta o abuso
se frene automáticamente en vez de tener costo cero para quien lo intenta.*

## Criterios de aceptación

- Un límite global por defecto aplica a todo el Backend (protección de
  base para cualquier endpoint futuro que no se piense explícitamente).
- `POST /auth/login`, `POST /payments/kushki/charge` y
  `POST /payments/kushki/webhook` tienen límites más estrictos que el
  global, ajustados a su perfil de uso legítimo real.
- Superar el límite responde `429 Too Many Requests` sin ejecutar el
  handler (Kushki reintentando un webhook legítimo no debe verse
  bloqueado por tráfico normal — el límite del webhook debe ser generoso
  para reintentos reales y solo cortar un patrón de fuerza bruta).
- Los umbrales son constantes fáciles de ubicar y ajustar, no están
  enterrados en lógica de negocio.

## Notas técnicas

- Librería: `@nestjs/throttler` (guard global vía `APP_GUARD` +
  `@Throttle(...)` por controlador/handler para overrides).
- Límites de partida (ajustables sin tocar el resto del código):
  - Global: 60 requests / 60s por IP.
  - `POST /auth/login`: 5 / 60s por IP.
  - `POST /payments/kushki/charge`: 10 / 60s por IP.
  - `POST /payments/kushki/webhook`: 30 / 60s por IP.
- No requiere estado compartido (Redis) para esta escala — el storage en
  memoria de `@nestjs/throttler` alcanza mientras el Backend corra en una
  sola instancia (ver `arquitectura/stack-y-hosting`); si en el futuro se
  escala a múltiples instancias, el límite por IP dejaría de ser preciso
  y habría que migrar a un storage compartido — anotado como gap futuro,
  no bloqueante ahora.

## Nota de implementación

- `ThrottlerModule.forRoot([{ ttl: 60_000, limit: 60 }])` + `ThrottlerGuard`
  como `APP_GUARD` global en `app.module.ts` — corre en cada request de
  toda la app; los tres endpoints sensibles solo necesitan `@Throttle`
  para AJUSTAR el límite por defecto, no para activarlo.
- **Bug de instalación encontrado y corregido:** `@nestjs/throttler@6.5.0`
  (la última disponible) declara su peer de `@nestjs/common` hasta
  `^11.0.0` — este proyecto usa Nest 12. El paquete funciona sin problema
  (la superficie que usa, guards/interceptors, no cambió entre esas
  versiones), solo el rango del peer no se actualizó todavía. Sin nada
  más, tanto `npm install` local como el `npm ci` del `Dockerfile`
  fallaban con `ERESOLVE`. Se agregó `backend/.npmrc`
  (`legacy-peer-deps=true`) y se actualizó `backend/Dockerfile` para
  copiarlo antes de cada `npm ci` (antes solo copiaba `package.json` +
  `package-lock.json`) — quitar `.npmrc` cuando `@nestjs/throttler`
  publique una versión con el peer ampliado a `^12.0.0`.
- **Verificado en vivo** contra el stack de `docker compose`: 7 requests
  seguidos a `POST /auth/login` → los primeros 5 pasan (401, credenciales
  inválidas), el 6º y 7º responden `429`; en paralelo, `GET
  /reservas/disponibilidad` (sin `@Throttle` propio, solo el límite
  global de 60/60s) siguió respondiendo 200 sin verse afectado.

## Actualización — auditoría de seguridad (2026-09-14)

La auditoría notó que `GET /reservas/:id/buscar` y `POST
/reservas/:id/cancelar` (la pseudo-autenticación pública "id + correo" de
`pagos/cancelacion-y-reembolsos`) solo heredaban el límite global de
60/min — generoso para lo que, en la práctica, es un intento de adivinar
el correo asociado a un `cuid` conocido. Se agregó `@Throttle({ default:
{ limit: 15, ttl: 60_000 } })` a ambos endpoints en
`reservas.controller.ts`/`cancelacion.controller.ts` — mismo criterio que
`/auth/login`: más estricto que el global, generoso para el uso legítimo
real (un cliente consultando su propia reserva no necesita más de 15
intentos/min).
