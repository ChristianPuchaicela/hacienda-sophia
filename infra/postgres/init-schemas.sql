-- @spec-anchor: arquitectura/stack-y-hosting
--
-- Se ejecuta una sola vez al crear el volumen de PostgreSQL (ver docker-compose.yml,
-- montado en /docker-entrypoint-initdb.d/). Crea los dos esquemas separados que usa
-- el proyecto dentro de la misma instancia de Postgres:
--   - "strapi"  -> usado por el CMS (cms/)
--   - "backend" -> usado por el Backend API (backend/, vía Prisma)
--
-- Los dos esquemas nunca se referencian entre sí vía SQL cruzado (ver criterios de
-- aceptación de arquitectura/backend-api-eleccion): la única comunicación entre CMS
-- y Backend API es HTTP/REST.

CREATE SCHEMA IF NOT EXISTS strapi;
CREATE SCHEMA IF NOT EXISTS backend;
