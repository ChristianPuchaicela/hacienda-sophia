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
