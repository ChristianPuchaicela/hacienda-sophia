# Hacienda Sofía (Sophia)

Proyecto principal de la plataforma digital para la Hacienda. Este repositorio contiene la arquitectura completa del proyecto, dividida en servicios independientes para el frontend, backend y gestión de contenidos.

## 🏗️ Arquitectura del Proyecto

El repositorio está organizado en los siguientes módulos principales:

- **`/frontend`**: Aplicación web desarrollada con Next.js, TypeScript y Tailwind CSS.
- **`/backend`**: API transaccional y de lógica de negocio desarrollada con NestJS y Prisma (PostgreSQL).
- **`/cms`**: Headless CMS basado en Strapi para la autogestión de contenidos.
- **`/infra`**: Archivos y scripts para infraestructura y despliegue (Docker, etc.).
- **`/specs`**: Especificaciones funcionales, no funcionales y arquitectura bajo la metodología Spec Driven Development.

## 🚀 Entorno de Desarrollo Local

El proyecto incluye un archivo `docker-compose.yml` en la raíz para levantar la infraestructura de desarrollo fácilmente (como las bases de datos requeridas por el CMS y el Backend).

### Requisitos Previos

- [Docker](https://www.docker.com/) y Docker Compose
- Node.js (v18 o superior)
- Configuración de variables de entorno (basarse en `.env.example` si aplica)

### Ejecución del Proyecto

El proyecto está dividido en varios módulos que pueden correrse de forma independiente según lo que necesites desarrollar. Primero, asegúrate de levantar los servicios base (bases de datos, etc.):

```bash
docker-compose up -d
```

Luego, instala las dependencias y arranca cada servicio en terminales separadas:

#### 1. Frontend (Next.js)
El sitio web interactivo orientado al usuario.
```bash
cd frontend
npm install
npm run dev
```
*Disponible en: http://localhost:3000*

#### 2. Backend (NestJS)
La API principal para transacciones y lógica de negocio.
```bash
cd backend
npm install
npm run start:dev
```
*Disponible en: http://localhost:3001*

#### 3. CMS (Strapi)
El panel de administración para contenido y multimedia.
```bash
cd cms
npm install
npm run develop
```
*Disponible en: http://localhost:1337*

## 📖 Metodología de Trabajo (Spec Driven Development)

Este proyecto utiliza **Spec Anchored Development**. Toda nueva funcionalidad o cambio arquitectónico debe reflejarse en los documentos de la carpeta `specs/`.

- **Regla Principal**: Antes de escribir o modificar código, asegúrate de que el archivo correspondiente cuente con la ancla correspondiente (`// @spec-anchor: <anchor>`) vinculada a un documento en `specs/`.
- **Automatización**: Usa `specs/scripts/check-anchors.sh` para validar que no haya anclas huérfanas en el código.
- Más detalles técnicos sobre esta metodología están disponibles en el archivo `CLAUDE.md`.

## 🖥️ Producción (VPS)

El sitio corre en un VPS de Hostinger (`srv1982903`) con Docker Compose + Nginx como reverse proxy. Referencia rápida de comandos — ver `arquitectura/operacion-produccion` y `arquitectura/stack-y-hosting` en `specs/` para el detalle completo.

### Conexión y ubicación

```bash
ssh root@srv1982903
cd /opt/hacienda-sophia
```

### Desplegar cambios

Primero, desde tu máquina local: `git push` a la rama que se despliega (`kushki`). Luego, en el VPS:

```bash
git pull
```

Y según qué cambió:

| Qué cambiaste | Comando |
|---|---|
| Solo `frontend/` | `docker compose build frontend && docker compose up -d frontend` |
| Algo en `cms/` (schema, content-types) | `docker compose build cms && docker compose up -d cms` |
| Algo en `backend/` (NestJS) | `docker compose build backend && docker compose up -d backend` |
| Varios servicios a la vez | `docker compose build frontend cms && docker compose up -d frontend cms` |
| Todo el stack desde cero | `docker compose build && docker compose up -d` |

`postgres` sigue corriendo sin interrupción salvo que lo incluyas explícitamente — `docker compose up -d <servicio>` reinicia solo ese contenedor.

### Ver estado y logs

```bash
docker compose ps
docker compose logs frontend --tail=50
docker compose logs cms --tail=50 | grep -i "en_venta\|ejemplar"
docker compose logs backend --tail=50
```

### Verificar que el sitio responde bien

```bash
curl -sI https://haciendasophia.com/ | grep -i content-security-policy
curl -s https://haciendasophia.com/sitemap.xml | head -5
curl -I --http2 https://haciendasophia.com/ | head -1
curl -I --http2 https://cms.haciendasophia.com/ | head -1
curl -I --http2 https://api.haciendasophia.com/ | head -1
```

### Nginx (reverse proxy)

Config real en `/etc/nginx/sites-available/hacienda-sophia` (plantilla de referencia versionada en `infra/nginx/hacienda-sophia.conf`, no es la que Nginx lee en el VPS).

```bash
sudo nginx -t                                       # validar sintaxis — SIEMPRE antes de recargar
sudo systemctl reload nginx                         # aplicar cambios sin downtime
sudo nginx -T 2>/dev/null | grep -B2 "listen 443"   # ver bloques SSL configurados
```

### Git (diagnóstico rápido)

```bash
git status
git log --oneline -5
git fetch origin && git status -sb   # confirmar que estás sincronizado con origin/kushki
```

### Postgres

```bash
docker compose exec postgres psql -U hacienda -d hacienda_sophia
```

## 🛠️ Stack Tecnológico Integrado

- **Frontend:** Next.js (React), TypeScript, Tailwind CSS
- **Backend:** NestJS, Prisma ORM, PostgreSQL
- **Gestor de Contenido:** Strapi CMS
- **Pagos:** Kushki y pagos por Transferencia
- **Hosting / Servidor:** Hostinger (VPS)
