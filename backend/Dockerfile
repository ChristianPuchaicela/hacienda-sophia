# @spec-anchor: arquitectura/stack-y-hosting
# Imagen de producción del Backend API (NestJS + Prisma).
# Build: docker build -t hacienda-sophia-backend ./backend
# Requiere DATABASE_URL en runtime (ver .env.example) apuntando al esquema
# "backend" de PostgreSQL.

FROM node:22-alpine AS deps
WORKDIR /app
# node:22-alpine trae npm 10.x; el lockfile se genera con npm 11+ y "npm ci"
# rechaza esa diferencia de versión como "out of sync". Se actualiza npm antes.
RUN npm install -g npm@11
COPY package.json package-lock.json .npmrc ./
RUN npm ci

FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN npm install -g npm@11
COPY package.json package-lock.json .npmrc ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/prisma.config.ts ./prisma.config.ts
# auditoría 2026-09-14: corría como root por defecto (única imagen de las
# 3 sin `USER`, ver cms/Dockerfile). `node:22-alpine` ya trae el usuario
# `node` (uid 1000) sin privilegios. `uploads/` se crea acá (en vez de
# dejar que el código lo cree en el primer request) para poder fijar su
# dueño antes de bajar de root — si no, Docker inicializa el volumen
# nombrado `backend_uploads` (ver docker-compose.yml) con permisos de
# root y `node` no podría escribir comprobantes.
RUN mkdir -p /app/uploads/comprobantes && chown -R node:node /app
USER node

EXPOSE 4000
# Aplica migraciones pendientes y luego arranca — seguro de repetir en cada deploy.
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]
