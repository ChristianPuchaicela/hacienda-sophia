---
id: RF-006
anchor: funcionales/redes-sociales
title: Integración de redes sociales
status: draft
domain: funcional
depends_on: [SP-004]
code_paths: ["frontend/components/social/"]
test_paths: ["frontend/components/social/__tests__/"]
---

## Descripción

Feed embebido de Instagram en Home, enlaces directos a Instagram y TikTok en header/footer, botones de compartir en publicaciones de galería y noticias.

## Criterios de aceptación

- Si el feed de Instagram falla en cargar (API caída), la página no se rompe — se muestra un enlace de respaldo al perfil.
- Cada clic en un enlace social dispara el evento `social_click` de GA4 (ver `analytics/ga4-eventos`).
