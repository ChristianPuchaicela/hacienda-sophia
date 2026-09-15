---
id: N/A
anchor: arquitectura/ci-cd
title: Integración continua (CI)
status: implementado
domain: arquitectura
depends_on: [arquitectura/stack-y-hosting, arquitectura/backend-api-eleccion]
code_paths: [".github/workflows/ci.yml"]
test_paths: []
---

## Descripción

Hasta la auditoría de seguridad del 2026-09-14 no existía ningún pipeline
de integración continua en el repositorio. El Backend ya tenía una suite
de tests real (`backend/src/**/*.spec.ts`, `backend/test/*.e2e-spec.ts`)
pero nada la ejecutaba automáticamente — un `git push` con tests rotos,
build roto o lint roto se mergeaba sin ninguna señal, y la protección que
sí existía en el código dependía por completo de que cada desarrollador
se acordara de correr `npm test` a mano antes de subir.

## Historia de usuario

*Como responsable técnico, quiero que cada Pull Request contra `main`
corra lint + tests + build de los tres servicios automáticamente, para
que un cambio que rompe algo no se pueda mergear sin que nadie se entere.*

## Criterios de aceptación

- Un Pull Request contra `main` dispara un workflow que corre, por cada
  servicio que tenga los scripts correspondientes: instalación de
  dependencias, lint, tests y build.
- El job del Backend corre contra una base de datos Postgres real
  (servicio efímero del propio workflow, no mockeada) — incluye tanto los
  tests unitarios como los `e2e`, y aplica las migraciones de Prisma
  antes de correrlos.
- Una vulnerabilidad de `npm audit` se reporta en el log del workflow sin
  bloquear el merge (hay CVEs sin fix disponible hoy — ver
  `06-no-funcionales/rendimiento-seo-seguridad`) — es informativo, no un
  gate.
- El workflow puede dispararse a mano (`workflow_dispatch`) sin esperar
  un push/PR.

## Notas técnicas

- **Un solo archivo, tres jobs independientes** (`backend`, `cms`,
  `frontend`) — corren en paralelo, cada uno con su propio
  `working-directory` y su propio cache de `npm` (`actions/setup-node`
  con `cache: npm` + `cache-dependency-path` al `package-lock.json` del
  servicio).
- **`backend`:** levanta un contenedor `postgres:16-alpine` como
  `services:` del job (igual versión que `docker-compose.yml`), crea el
  esquema `backend` a mano (el `init-schemas.sql` de
  `infra/postgres/` solo corre en el `docker-entrypoint-initdb.d` real,
  no en el servicio efímero de Actions), corre `prisma generate` +
  `prisma migrate deploy`, y recién ahí `lint`, `test` (unitarios,
  mockean Prisma — no dependen de la base real, pero correr con ella
  disponible no cuesta nada), `test:e2e` (sí levanta el `AppModule`
  completo, incluida la conexión real a Postgres) y `build`.
- **`cms`:** usa `DATABASE_CLIENT=sqlite` para el build — `strapi build`
  solo empaqueta el panel admin, no necesita Postgres real, y evita un
  segundo servicio de base de datos en el workflow. Los 6 secretos de
  Strapi (`APP_KEYS`, `ADMIN_JWT_SECRET`, etc.) se setean a valores fijos
  *solo de CI*, nunca reusados en ningún entorno real. Strapi no tiene
  script de `lint`/`test` propio en este proyecto — el job se limita a
  `npm ci` + `npm run build`.
- **`frontend`:** `npm ci` + `lint` + `tsc --noEmit`. **`next build` se
  excluye deliberadamente por ahora** — las páginas de contenido hacen
  `fetch` a Strapi/Backend en tiempo de build (ISR estático), y el
  workflow no levanta esos dos servicios todavía; intentarlo sin ellos
  produce un build roto por causas de infraestructura, no por bugs
  reales, lo que vuelve el gate ruidoso en vez de útil. Queda como tarea
  futura (levantar `cms`+`backend` como `services:` del job, o migrar las
  páginas de contenido a `dynamic = 'force-dynamic'`/manejo explícito de
  CMS caído antes de intentarlo).
- **`npm audit --omit=dev`** corre en los tres jobs con
  `continue-on-error: true` — hoy el Backend tiene 6 vulnerabilidades
  "high" (`multer`, sin fix disponible; `mysql2`, dependencia transitiva
  de Prisma no usada en este proyecto) y el CMS 23 (`react-router-dom`,
  `stream-json`, resueltas solo con un upgrade mayor de Strapi) — bloquear
  el merge por esto hoy dejaría el repo permanentemente rojo. Queda
  como reporte visible en cada corrida, no como gate, hasta que se
  resuelva cada CVE puntual o se acepte el riesgo explícitamente.
- **Triggers:** `push`/`pull_request` contra `main`, más
  `workflow_dispatch` para correr a mano. No corre en cada push a una
  rama de feature (ej. `kushki`) para no gastar minutos de Actions en
  cada commit intermedio — el PR contra `main` es el gate real.
