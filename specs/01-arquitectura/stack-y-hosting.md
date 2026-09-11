---
id: N/A
anchor: arquitectura/stack-y-hosting
title: Stack tecnológico y hosting
status: implementado
domain: arquitectura
depends_on: [SP-012]
code_paths: ["infra/", "docker-compose.yml", "frontend/", "cms/", "backend/"]
test_paths: []
---

## Descripción

Decisión de stack y de dónde vive cada pieza del sistema.

```
                   HACIENDA SOPHIA
                          │
                          ▼
                 ┌─────────────────┐
                 │     Next.js     │
                 │   TypeScript    │
                 │    Tailwind     │
                 └────────┬────────┘
                          │
             ┌────────────┼────────────┐
             │            │            │
             ▼            ▼            ▼
          Strapi       Backend      Analytics
            CMS        (NestJS)        GA4
             │            │
             │       ┌────┴─────┐
             │       │          │
             │       ▼          ▼
             │    Kushki   Transferencia
             │
             ▼
          PostgreSQL  (esquemas separados: strapi / backend)
```

| Capa | Tecnología |
|---|---|
| Frontend | Next.js + TypeScript + Tailwind |
| CMS | Strapi |
| Backend API | NestJS + Prisma (ver `arquitectura/backend-api-eleccion`) |
| Base de datos | PostgreSQL — una instancia, esquemas separados (`strapi`, `backend`) |
| Pagos | Kushki + transferencia bancaria |
| Analytics | Google Analytics 4 |
| Hosting | Hostinger (VPS) — aloja los tres servicios y la base de datos |

## Hosting en Hostinger — implicaciones operativas

- **Nginx** como reverse proxy delante de Next.js, Strapi y el Backend API (cada uno en su puerto interno).
- **PM2** o Docker Compose para mantener vivos los tres procesos Node.js, con reinicio automático.
- **Certbot / Let's Encrypt** para HTTPS obligatorio en todos los subdominios.
- **Backups automatizados** de PostgreSQL vía cron + `pg_dump` (un VPS no trae backups de base de datos gestionados por defecto).
- Si el tráfico crece (SP-012), evaluar Cloudflare delante del VPS como CDN/caché sin migrar el backend.

## Criterios de aceptación

- El plan de Hostinger contratado soporta procesos Node.js persistentes (VPS, no hosting compartido tradicional) — **pendiente de confirmar con el cliente**.
- Los tres servicios corren detrás de HTTPS antes de cualquier lanzamiento a producción.
