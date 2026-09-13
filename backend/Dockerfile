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

EXPOSE 4000
# Aplica migraciones pendientes y luego arranca — seguro de repetir en cada deploy.
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]
