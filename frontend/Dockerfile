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
COPY --from=build /app/public ./public
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]
