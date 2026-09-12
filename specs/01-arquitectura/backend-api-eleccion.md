---
id: N/A
anchor: arquitectura/backend-api-eleccion
title: Elección del Backend API
status: implementado
domain: arquitectura
depends_on: [SP-005, SP-006, SP-007, SP-012]
code_paths: ["backend/"]
test_paths: []
---

## Descripción

El Backend API maneja todo lo transaccional (reservas, pagos, la FSM) que no vive en Strapi. Se eligió **NestJS + Prisma** sobre PostgreSQL.

## Justificación

| Opción | Motivo de descarte / elección |
|---|---|
| Express minimalista | Requiere reconstruir manualmente estructura modular, inyección de dependencias y manejo de tareas programadas — más propenso a errores al crecer los dominios (reservas, pagos, notificaciones). |
| API Routes de Next.js | Acopla el backend transaccional al ciclo de vida del frontend; dificulta tareas en segundo plano (expirar reservas) y no encaja con un hosting que ya es un VPS y no serverless. |
| **NestJS (elegido)** | TypeScript nativo, arquitectura modular por dominio, guards/interceptors para validar firmas de webhooks y roles, soporte nativo de tareas programadas (`@nestjs/schedule`) necesario para la FSM de reservas. |

- **Prisma** como ORM: tipos TypeScript autogenerados desde el esquema, migraciones versionadas, integración directa con NestJS.
- **Esquemas separados en PostgreSQL:** Strapi usa su propio esquema; el Backend API usa el esquema `backend` en la misma instancia — evita colisiones y permite escalar cada uno por separado a futuro.

## Criterios de aceptación

- Ningún módulo de negocio (reservas, pagos) vive dentro del proyecto Next.js — todo pasa por el Backend API vía HTTP/REST.
- El esquema `backend` de Prisma no referencia tablas del esquema `strapi` directamente (comunicación solo vía API, nunca vía SQL cruzado).

## Nota técnica

**Bug real encontrado y corregido al implementar `funcionales/motor-reservas`**
(el primer spec en usar un modelo de Prisma de verdad — antes de eso,
`PrismaModule` conectaba pero nada consultaba ninguna tabla): el
`?schema=backend` de `DATABASE_URL` es una convención del motor de
consultas clásico de Prisma. El adaptador `@prisma/adapter-pg` (que este
proyecto usa porque el generador `prisma-client` de Prisma 7 ya no trae
motor embebido — ver `prisma.service.ts`) le pasa la connection string
tal cual a `pg.Pool`, que no la interpreta — todas las consultas caían en
el esquema `public` (sin tablas) en vez de `backend`. Se corrigió pasando
`schema` como segunda opción del constructor de `PrismaPg`, parseada de
la URL. Cualquier proyecto que adopte este mismo patrón (Prisma 7 +
`@prisma/adapter-pg` + esquema no-`public`) debe tenerlo presente.
