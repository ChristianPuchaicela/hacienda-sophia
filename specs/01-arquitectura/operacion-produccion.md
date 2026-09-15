---
id: N/A
anchor: arquitectura/operacion-produccion
title: Operación en producción — healthcheck, alertas, backups y endurecimiento
status: en-progreso
domain: arquitectura
depends_on: [arquitectura/stack-y-hosting, arquitectura/observabilidad-pagos]
code_paths:
  [
    "backend/src/health/",
    "backend/src/reservas/email/confirmacion-email.service.ts",
    "backend/src/payments/kushki/kushki.controller.ts",
    "backend/Dockerfile",
    "frontend/Dockerfile",
    "docker-compose.yml",
    "infra/nginx/hacienda-sophia.conf",
    "infra/postgres/backup.sh",
  ]
test_paths: ["backend/src/health/health.controller.spec.ts"]
---

## Descripción

La auditoría de seguridad del 2026-09-14 encontró varios gaps operativos
transversales que no encajan en un solo spec funcional existente: sin
`healthcheck` HTTP real, sin ninguna alerta cuando algo falla, sin
backups de Postgres, contenedores de Backend/Frontend corriendo como
root, y credenciales por defecto de `docker-compose.yml` que arrancan
igual aunque nadie las haya reemplazado. Este spec agrupa esas piezas de
"operación en producción" — cosas que hay que tener listas antes de que
el sitio maneje reservas y pagos reales, pero que no son parte de ningún
flujo de negocio puntual.

## Historia de usuario

*Como responsable técnico, quiero enterarme activamente si el Backend
pierde conexión con la base de datos o si un webhook de pago falla, y
tener un backup restaurable si algo sale mal — sin depender de acordarme
de revisar logs o la base de datos a mano.*

## Criterios de aceptación

- Existe un endpoint HTTP público de bajo costo que reporta si el
  Backend y sus dependencias críticas (Postgres, Strapi) están sanos, apto
  para un monitor externo de uptime.
- Un webhook de Kushki que termina en `resultado: 'error'` (la transición
  de la FSM falló) dispara una notificación, no solo quedar consultable
  en `WebhookEvento`.
- Existe un script de backup de Postgres, ejecutable por cron, que
  respalda ambos esquemas (`strapi` y `backend`).
- Los contenedores de Backend y Frontend corren como usuario sin
  privilegios, igual que ya lo hace el del CMS.
- `docker-compose.yml` no arranca con las credenciales `changeme`/de
  ejemplo si nadie las reemplazó — falla explícito, igual que ya hace
  hoy con `JWT_SECRET`.

## Notas técnicas

### Healthcheck (`GET /health`)

- Nuevo `HealthController` (`backend/src/health/`), público (sin guard —
  un monitor externo no tiene credenciales de staff). Verifica:
  - Postgres: `SELECT 1` vía `PrismaService`.
  - Strapi: `GET {STRAPI_URL}/api/politica-cancelacion` con timeout corto
    (reusa el mismo endpoint público que ya existe, sin agregar
    superficie nueva) — degradado (`strapi: false`) no es fatal para el
    healthcheck en sí (el Backend puede seguir sirviendo `/reservas` con
    datos ya en Postgres aunque Strapi esté caído), pero sí se reporta.
  - Responde `200` con `{ status: 'ok' | 'degraded', postgres: boolean,
    strapi: boolean }` — `degraded` (no `503`) si Strapi falla pero
    Postgres está bien, porque el Backend en sí sigue operativo; `503` si
    Postgres falla (ahí sí, nada funciona).
- Reemplaza a `GET /` (`AppController`, "Hello World") como el endpoint a
  apuntar desde un monitor externo (UptimeRobot/Better Stack/similar) —
  ese sigue existiendo tal cual, sin relación con salud real.

### Alertas de webhook fallido

- `ConfirmacionEmailService` gana un método `notificarErrorWebhook(detalle: string)`
  — mismo mecanismo de envío que el resto del servicio (SMTP real o
  sandbox Ethereal según configuración), mismo destinatario que PAG-007
  (`GESTOR_RESERVAS_EMAIL`; sin configurar, solo se loguea, igual que el
  resto de las notificaciones de este servicio).
- `KushkiController.handleWebhook` la llama en la rama que ya marcaba
  `resultado: 'error'` — no se agregó ninguna alerta para `'invalido'`
  (secreto incorrecto): un webhook con el secreto mal es, la mayoría de
  las veces, ruido/escaneo automatizado, y alertar en cada uno saturaría
  el correo del Gestor de Reservas sin aportar nada — sigue solo
  auditado en `WebhookEvento`, consultable si hace falta investigar un
  patrón.

### Backups de Postgres

- `infra/postgres/backup.sh`: `pg_dump` de ambos esquemas
  (`--schema=strapi --schema=backend`) contra la misma `DATABASE_URL`
  usada por Postgres, comprimido (`gzip`), con timestamp en el nombre de
  archivo, y poda de backups locales con más de 14 días. Pensado para
  correr **dentro** del contenedor de Postgres (`docker compose exec
  postgres ...`) o directo en el VPS si Postgres corre nativo — no
  requiere ninguna dependencia fuera de `pg_dump`/`gzip`.
- **No sube a ningún storage externo (S3/Backblaze/etc.) todavía** — el
  cliente no ha definido dónde debe vivir el backup fuera del propio VPS
  (mismo tipo de "dato pendiente del cliente" que las credenciales
  bancarias/Kushki reales). El script deja un comentario explícito con el
  punto de extensión (`# TODO: subir $ARCHIVO a un storage externo antes
  de terminar`) — un backup que solo vive en el mismo disco que protege
  no sobrevive la mayoría de los desastres reales (disco corrupto, VPS
  comprometido), así que este paso es necesario antes de confiar en él
  para producción.
- La línea de cron sugerida (`0 3 * * * ...`) queda documentada como
  comentario en el propio script — instalar el cron real en el VPS de
  Hostinger no es ejecutable desde este entorno.

### Contenedores sin root

- `backend/Dockerfile` y `frontend/Dockerfile`: se agregó `USER node` en
  el stage `runner` (la imagen base `node:22-alpine` ya trae ese usuario
  sin privilegios) + `chown` de los archivos copiados y del directorio
  `uploads/` del Backend (donde se escriben los comprobantes) — mismo
  patrón que ya usaba `cms/Dockerfile`.

### Credenciales por defecto de `docker-compose.yml`

- `POSTGRES_PASSWORD` y los 6 secretos de Strapi
  (`STRAPI_APP_KEYS`/`STRAPI_API_TOKEN_SALT`/`STRAPI_ADMIN_JWT_SECRET`/
  `STRAPI_JWT_SECRET`/`STRAPI_TRANSFER_TOKEN_SALT`/`STRAPI_ENCRYPTION_KEY`)
  pasan de `${VAR:-changeme}` a `${VAR:?Generar uno con openssl rand
  -base64 32}` — mismo patrón que ya usaba `JWT_SECRET`. Antes de este
  cambio, un `docker compose up` sin un `.env` completo arrancaba igual
  con credenciales públicamente conocidas (documentadas en este mismo
  repo); ahora falla explícito, listando exactamente qué variable falta.
  `POSTGRES_USER`/`POSTGRES_DB` se dejan con default (son nombres, no
  secretos).

### Nginx — `client_max_body_size`

- `infra/nginx/hacienda-sophia.conf`: se agregó `client_max_body_size
  10m;` en el bloque del Backend — mitigación de borde (antes de que la
  request llegue a Node/`multer`) para el hallazgo de la auditoría sobre
  las CVEs de `multer` sin fix disponible (`DoS` vía nombres de campo
  maliciosos / fuga de descriptores en uploads grandes). El límite real
  de negocio (5MB) lo sigue aplicando `TransferenciaService`; este es un
  techo duro adicional en la capa que sí es ejecutable desde este
  entorno (a diferencia de HTTPS, que depende de `certbot` contra un
  dominio real).
