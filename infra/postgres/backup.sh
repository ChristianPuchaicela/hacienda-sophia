#!/usr/bin/env bash
# @spec-anchor: arquitectura/operacion-produccion
#
# Backup diario de los esquemas "strapi" y "backend" de PostgreSQL —
# ver specs/01-arquitectura/operacion-produccion.md.
#
# Uso pensado (contenedor de docker-compose.yml, sin instalar nada extra
# en el VPS — usa el `pg_dump` que ya trae la imagen `postgres:16-alpine`):
#
#   docker compose exec -T -e PGPASSWORD="$POSTGRES_PASSWORD" postgres \
#     bash < infra/postgres/backup.sh
#
# ...o, si Postgres corre nativo en el VPS (sin Docker), directo:
#
#   PGPASSWORD="..." bash infra/postgres/backup.sh
#
# Línea de cron sugerida para el VPS (todos los días 03:00, hora local del
# servidor) — instalar esto en el VPS real no es ejecutable desde este
# entorno, queda como documentación:
#
#   0 3 * * * cd /ruta/al/repo && docker compose exec -T \
#     -e PGPASSWORD="$(grep ^POSTGRES_PASSWORD .env | cut -d= -f2)" postgres \
#     bash < infra/postgres/backup.sh >> /var/log/hacienda-sophia-backup.log 2>&1

set -euo pipefail

POSTGRES_USER="${POSTGRES_USER:-hacienda}"
POSTGRES_DB="${POSTGRES_DB:-hacienda_sophia}"
POSTGRES_HOST="${POSTGRES_HOST:-localhost}"
POSTGRES_PORT="${POSTGRES_PORT:-5432}"
# Directorio de salida — dentro del contenedor de Postgres, `/backups` solo
# existe si se monta un volumen ahí (ver nota más abajo); fuera de Docker,
# cualquier ruta con espacio y permisos de escritura sirve.
DESTINO="${BACKUP_DIR:-/backups}"
FECHA="$(date +%Y%m%d-%H%M%S)"
ARCHIVO="${DESTINO}/hacienda-sophia-${FECHA}.sql.gz"

mkdir -p "$DESTINO"

echo "[backup] Volcando esquemas strapi+backend de ${POSTGRES_DB}@${POSTGRES_HOST}:${POSTGRES_PORT} -> ${ARCHIVO}"
pg_dump \
  --host="$POSTGRES_HOST" \
  --port="$POSTGRES_PORT" \
  --username="$POSTGRES_USER" \
  --dbname="$POSTGRES_DB" \
  --schema=strapi \
  --schema=backend \
  --no-owner \
  --format=plain \
  | gzip > "$ARCHIVO"

echo "[backup] Listo: $(du -h "$ARCHIVO" | cut -f1)"

# TODO: subir $ARCHIVO a un storage externo (S3/Backblaze/similar) antes
# de terminar — un backup que solo vive en el mismo disco que protege no
# sobrevive la mayoría de los desastres reales (disco corrupto, VPS
# comprometido). El cliente todavía no definió dónde debe vivir el backup
# fuera del VPS — mismo tipo de "dato pendiente del cliente" que las
# credenciales bancarias/Kushki reales (ver backend/.env.example).

# Poda local: conserva solo los últimos 14 días — evita llenar el disco
# del VPS mientras no haya un destino externo configurado.
find "$DESTINO" -name 'hacienda-sophia-*.sql.gz' -mtime +14 -delete

echo "[backup] Backups locales con más de 14 días eliminados."
