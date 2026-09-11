# @spec-anchor: arquitectura/stack-y-hosting
# Imagen de producción del CMS (Strapi).
# Build: docker build -t hacienda-sophia-cms ./cms

FROM node:22-alpine AS build
# build-base/python3 y vips-dev: dependencias nativas de Strapi (sharp, etc.)
RUN apk add --no-cache build-base gcc autoconf automake zlib-dev libpng-dev vips-dev git python3
WORKDIR /app
# node:22-alpine trae npm 10.x; el lockfile se genera con npm 11+ y "npm ci"
# rechaza esa diferencia de versión como "out of sync". Se actualiza npm antes.
RUN npm install -g npm@11
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ENV NODE_ENV=production
RUN npm run build

FROM node:22-alpine AS runner
RUN apk add --no-cache vips-dev
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app ./
RUN chown -R node:node /app
USER node

EXPOSE 1337
CMD ["npm", "run", "start"]
