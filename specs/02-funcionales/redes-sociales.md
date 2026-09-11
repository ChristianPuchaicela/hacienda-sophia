---
id: RF-006
anchor: funcionales/redes-sociales
title: Integración de redes sociales
status: implementado
domain: funcional
depends_on: [SP-004]
code_paths: ["frontend/src/components/social/", "frontend/src/components/icons/instagram-icon.tsx", "frontend/src/components/icons/tiktok-icon.tsx", "frontend/src/components/galeria/share-button.tsx"]
test_paths: ["frontend/src/components/social/__tests__/"]
---

## Descripción

Feed embebido de Instagram en Home, enlaces directos a Instagram y TikTok en header/footer, botones de compartir en publicaciones de galería y noticias.

## Criterios de aceptación

- Si el feed de Instagram falla en cargar (API caída), la página no se rompe — se muestra un enlace de respaldo al perfil.
- Cada clic en un enlace social dispara el evento `social_click` de GA4 (ver `analytics/ga4-eventos`).

## Notas técnicas

**Feed de Instagram:** la API oficial de Instagram (Graph API) no permite
listar publicaciones de un perfil sin un token de cuenta de negocio — no es
algo que se pueda resolver sin esa credencial. `InstagramFeed`
(`frontend/src/components/social/instagram-feed.tsx`) usa en su lugar un
iframe de un widget externo configurable (`NEXT_PUBLIC_INSTAGRAM_FEED_EMBED_URL`
— ver `frontend/.env.example`; ej. SnapWidget/LightWidget/Elfsight). Mientras
no esté configurado, tarde más de 8s en cargar, o el `onError` del iframe
dispare, se muestra el enlace de respaldo al perfil (`redes_sociales.instagram`
de `Institucional`) — cumple el criterio de aceptación literalmente.

**Enlaces de Instagram/TikTok:** en header y footer, sourced desde
`Institucional.redes_sociales` (mismo campo que ya usa `funcionales/institucional`
para WhatsApp). Si no hay URL cargada, el ícono correspondiente no se
renderiza — no se inventan perfiles. lucide-react no trae iconos de marca en
esta versión; `InstagramIcon`/`TikTokIcon` son SVG propios (mismo patrón que
`WhatsAppIcon`, ya en `funcionales/institucional`).

**Botón de compartir en galería:** agregado en el lightbox de
`funcionales/galeria` (`galeria-explorer.tsx`) — usa la Web Share API nativa
y cae a copiar el enlace al portapapeles si no está disponible. "Noticias"
(mencionado en la descripción) no tiene página ni spec propio todavía en
este proyecto — no se implementó ahí por no existir la superficie donde
hacerlo.

**Evento `social_click` (GA4):** implementado vía un seam mínimo,
`frontend/src/lib/analytics/track.ts` (`// @spec-anchor: analytics/ga4-eventos`).
Esto NO implementa `analytics/ga4-eventos` completo — ese spec sigue en
`draft` porque faltan el contenedor de Google Tag Manager y el Consent Mode
(ANL-002/ANL-003), que son su propio trabajo. Mientras tanto, si
`window.dataLayer` no existe, el evento solo se loguea en consola en
desarrollo — no rompe nada. De paso, aprovechando el seam, se conectaron
también `whatsapp_click` (botón de WhatsApp, `funcionales/institucional`) y
`gallery_view`/`share` (lightbox de `funcionales/galeria`), ya que estaban
en la tabla de eventos de `analytics/ga4-eventos` y el costo de conectarlos
era mínimo.
