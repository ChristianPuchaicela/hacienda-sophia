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
- El frontend público responde por HTTP/2 (no solo HTTPS) — ver nota técnica 2026-09-18.

## Notas técnicas

**auditoría 2026-09-18 — HTTP/1.1 en vez de HTTP/2 (encontrado y corregido en vivo):**
verificado contra `haciendasophia.com` con la Performance API del navegador
(`nextHopProtocol`) — el sitio responde por HTTP/1.1. Causa: `certbot --nginx`
agrega el bloque `listen 443 ssl;` pero no activa HTTP/2 por defecto, hay que
sumarlo a mano (`http2 on;`, sintaxis de Nginx ≥ 1.25.1 — el VPS corre Nginx
1.28.3). Sin HTTP/2 (sin multiplexión, tope de ~6 conexiones simultáneas por
dominio en el navegador), el video de fondo del Hero (streaming de larga
duración, medido en 18.9s) compite por ese pool limitado con el resto de las
requests — causa real del síntoma reportado "moverse entre secciones del nav
se demora en mostrar el contenido". Fix documentado en
`infra/nginx/hacienda-sophia.conf` (bloque 443 + `http2 on;` a agregar en el
Nginx real del VPS, `/etc/nginx/sites-available/`, no en este repo — el
archivo del repo es solo la plantilla de referencia).

**Aplicado en el VPS (2026-09-18):** se agregó `http2 on;` después de cada
`listen 443 ssl; # managed by Certbot` en `/etc/nginx/sites-available/hacienda-sophia`
(backup guardado como `hacienda-sophia.bak-20260918`), `nginx -t` validado y
`systemctl reload nginx` aplicado sin downtime. Verificado en vivo con
`curl -I --http2` (los 3 subdominios responden `HTTP/2`) y con
`performance.getEntriesByType('navigation')[0].nextHopProtocol` desde el
navegador real (`"h2"`). Este criterio de aceptación queda cumplido.
