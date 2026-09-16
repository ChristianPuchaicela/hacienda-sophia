# @spec-anchor: arquitectura/stack-y-hosting
# Imagen de producción del Frontend (Next.js standalone).
# Build: docker build -t hacienda-sophia-frontend ./frontend

FROM node:22-alpine AS deps
WORKDIR /app
# node:22-alpine trae npm 10.x; el lockfile se genera con npm 11+ y "npm ci"
# rechaza esa diferencia de versión como "out of sync". Se actualiza npm antes.
RUN npm install -g npm@11
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS build
WORKDIR /app
# auditoría 2026-09-16 (arquitectura/operacion-produccion): sin este ARG,
# process.env.NEXT_PUBLIC_BACKEND_URL queda undefined durante `npm run
# build` y Next.js hornea el fallback "http://localhost:4000" (ver
# lib/auth/auth-client.ts, lib/pagos/kushki-client.ts, etc.) como string
# literal en el JS que corre en el navegador de cada visitante — el login
# de staff, la reserva/pago con Kushki y el CSP connect-src quedaban rotos
# en producción porque NEXT_PUBLIC_* solo se puede inyectar en build time,
# nunca en runtime (a diferencia de STRAPI_URL, que el servidor lee en
# runtime y por eso sí funciona vía `environment:` en docker-compose.yml).
ARG NEXT_PUBLIC_BACKEND_URL
ENV NEXT_PUBLIC_BACKEND_URL=$NEXT_PUBLIC_BACKEND_URL
# auditoría 2026-09-17: mismo problema, otra variable -- sitemap.ts,
# robots.ts y `alternates.canonical` (frontend/src/lib/seo/site.ts) usan
# NEXT_PUBLIC_SITE_URL para construir URLs absolutas. Sin este ARG,
# siempre horneaba "http://localhost:3000", visible en /sitemap.xml de
# producción sin importar qué hubiera en el .env del VPS.
ARG NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
# auditoría 2026-09-14: corría como root por defecto (única imagen de las
# 3 sin `USER`, ver cms/Dockerfile). `node:22-alpine` ya trae el usuario
# `node` (uid 1000) sin privilegios.
USER node

EXPOSE 3000
CMD ["node", "server.js"]
