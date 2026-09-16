// @spec-anchor: arquitectura/stack-y-hosting
// @spec-anchor: funcionales/galeria
// @spec-anchor: no-funcionales/rendimiento-seo-seguridad
// @spec-anchor: funcionales/seo-tecnico
import type { NextConfig } from "next";

type RemotePatterns = Required<NonNullable<NextConfig["images"]>>["remotePatterns"];

const nextConfig: NextConfig = {
  // Build de producción autocontenido (node server + deps mínimas) — usado
  // por frontend/Dockerfile para no copiar node_modules completo a la imagen.
  output: "standalone",
  images: {
    // Permite cargar imágenes desde localhost durante desarrollo
    dangerouslyAllowLocalIP: true,
    // Hosts desde donde `next/image` puede servir medios subidos en Strapi
    // (ver frontend/src/lib/cms/galeria.ts). Cubre desarrollo local, la red
    // interna de docker-compose y, si STRAPI_URL apunta a un dominio real
    // (producción), ese host también.
    remotePatterns: buildStrapiRemotePatterns(),
  },
  // no-funcionales/rendimiento-seo-seguridad (NFR — seguridad): cabeceras
  // base que no dependen de dominio/certificado. HTTPS en sí (HSTS solo
  // tiene efecto sobre una conexión ya HTTPS) y el redirect 80→443 son
  // trabajo de infra/nginx/ (certbot, ver ese archivo) — no algo que se
  // resuelva desde acá.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          // auditoría 2026-09-16 (Lighthouse "Asegura que el aislamiento de
          // orígenes sea adecuado con COOP"): "same-origin" a secas
          // rompería cualquier flujo de pago que abra un popup de 3D
          // Secure y necesite volver a leer `window.opener` -- todavía no
          // aplica (Kushki sigue sin credenciales reales, ver
          // pagos/kushki), pero "same-origin-allow-popups" ya aísla la
          // ventana principal de openers/openees cruzados (el ataque que
          // busca mitigar COOP) sin bloquear esa posibilidad futura. Nada
          // en el código actual (WhatsApp, Instagram, redes sociales,
          // ShareButton con Web Share API, el visor de comprobantes en
          // /staff) depende de `window.opener`, así que no hay regresión.
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "Content-Security-Policy", value: buildCspHeader() },
        ],
      },
      {
        // auditoría 2026-09-16 (checklist SEO): "/staff" nunca debe
        // indexarse -- `app/staff/layout.tsx` es un Client Component
        // ("use client", necesita useState/useEffect para leer la sesión),
        // así que no puede exportar `metadata` con `robots: { index:
        // false }` como sí se hizo en pagos/prueba/page.tsx (Server
        // Component). El header X-Robots-Tag es la forma de lograr lo
        // mismo sin depender de que la página sea un Server Component.
        source: "/staff/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

/**
 * auditoría 2026-09-15 — antes deliberadamente pendiente ("una CSP mal
 * ajustada rompe algo sin avisar"). Cada dominio de abajo se verificó
 * contra el código real (no de memoria) antes de agregarlo:
 *
 * - `unsafe-inline` en `script-src`/`style-src`: sin esto no arrancan ni
 *   el snippet inline que inyecta `@next/third-parties/google` (GTM) ni
 *   la hidratación del propio Next.js. La alternativa correcta (nonces
 *   por request, ver docs de Next) exige renderizado 100% dinámico en
 *   todo el sitio — incompatible con el ISR de 60s que ya exige CMS-001
 *   en cada página que lee del CMS. Es una concesión real, no un
 *   descuido: la protección de fondo contra XSS sigue siendo el escapado
 *   automático de React (nunca se usa `dangerouslySetInnerHTML` con texto
 *   de usuario en este proyecto), la CSP acá es la capa extra que sí
 *   bloquea cargar un script *externo* no listado.
 *   Reconfirmado 2026-09-16 (Lighthouse "Asegura que la CSP sea efectiva
 *   frente a ataques XSS" marca exactamente esto en `script-src`): de los
 *   9 `<script>` inline que sirve la home, 7 son el payload de streaming
 *   de RSC del propio Next.js (`self.__next_f.push(...)`) — cambia por
 *   página y por contenido del CMS, así que no se puede fijar por hash
 *   de CSP. Nonces por request seguiría exigiendo el mismo salto a
 *   renderizado dinámico de arriba. Decisión: mantener como está.
 * - `https://www.googletagmanager.com` (script-src/connect-src/img-src) +
 *   `https://www.google-analytics.com`/`https://analytics.google.com`
 *   (connect-src/img-src): GTM (`google-tag-manager-loader.tsx`,
 *   analytics/ga4-eventos) — no carga nada todavía sin
 *   `NEXT_PUBLIC_GTM_ID`, pero se deja permitido para no repetir esta
 *   pasada el día que se configure.
 * - `https://api.kushkipagos.com`/`https://api-uat.kushkipagos.com`
 *   (connect-src) y `https://spa-js-inputs.kushkipagos.com`/
 *   `https://uat-spa-js-inputs.kushkipagos.ninja` (frame-src): dominios
 *   reales que usa `@kushki/js-sdk` (grep contra
 *   node_modules/@kushki/js-sdk — no documentación de terceros), tanto
 *   producción como sandbox/UAT, para los Hosted Fields de la tarjeta
 *   (kushki-card-form.tsx) — el número/CVV se tokenizan dentro de esos
 *   iframes, nunca tocan nuestro DOM.
 * - `https://www.google.com` (frame-src): el mapa embebido
 *   (`ubicacion-mapa.tsx`) — la URL real la escribe el Editor de
 *   Contenido en Strapi (`Institucional.ubicacion.mapa_embed_url`); si
 *   algún día cambian de Google Maps a otro proveedor de mapas, este
 *   dominio hay que actualizarlo a mano.
 * - `https://www.instagram.com` (frame-src): posts embebidos
 *   (`instagram-feed.tsx`, vía `/p/<id>/embed`) — el feed usa el embed
 *   nativo de Instagram, no el widget de terceros (SnapWidget/etc.) que
 *   menciona `frontend/.env.example` como alternativa no implementada.
 * - `img-src`/`font-src` no necesitan el host de Strapi: todas las
 *   imágenes pasan por el optimizador de `next/image`
 *   (`/_next/image?url=...`), que las trae server-side — el navegador
 *   nunca pide el host de Strapi directamente. Las fuentes
 *   (`next/font/google` en `layout.tsx`) se auto-hospedan en el build,
 *   tampoco salen a `fonts.googleapis.com` en producción.
 *
 * Trusted Types (`require-trusted-types-for 'script'`, Lighthouse
 * "Mitigar el XSS basado en DOM con Trusted Types") — probado 2026-09-16
 * en modo `Content-Security-Policy-Report-Only` antes de exigirlo de
 * verdad: viola en CADA carga de página, sin tocar ninguna ruta
 * específica — el propio runtime de Turbopack (el loader de chunks
 * modifica un `<script>` sin pasar por una policy) y el script que
 * inyecta `@next/third-parties/google` (GTM) disparan la violación antes
 * de que corra código propio. Ni React ni Turbopack expone hoy un hook
 * para registrar una `TrustedTypePolicy` compatible con su propio manejo
 * interno del DOM — activarlo de verdad rompería la carga de JS en
 * cualquier Chrome real (el único navegador que hoy lo hace cumplir).
 * No implementado: no es una concesión de performance como la de arriba,
 * es que el stack actual (Next.js 16 + Turbopack + React 19) no lo
 * soporta todavía. Revisar de nuevo si sube la versión de Next/React.
 */
function buildCspHeader(): string {
  const isDev = process.env.NODE_ENV === "development";
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:4000";
  const backendOrigin = safeOrigin(backendUrl);

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      ...(isDev ? ["'unsafe-eval'"] : []),
      "https://www.googletagmanager.com",
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      "https://www.googletagmanager.com",
      "https://www.google-analytics.com",
    ],
    "font-src": ["'self'"],
    "connect-src": [
      "'self'",
      ...(backendOrigin ? [backendOrigin] : []),
      "https://www.googletagmanager.com",
      "https://www.google-analytics.com",
      "https://analytics.google.com",
      "https://api.kushkipagos.com",
      "https://api-uat.kushkipagos.com",
    ],
    "frame-src": [
      "'self'",
      "https://www.google.com",
      "https://www.instagram.com",
      "https://spa-js-inputs.kushkipagos.com",
      "https://uat-spa-js-inputs.kushkipagos.ninja",
    ],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };

  const header = Object.entries(directives)
    .map(([directive, sources]) => `${directive} ${sources.join(" ")}`)
    .join("; ");

  return `${header}; upgrade-insecure-requests`;
}

function safeOrigin(url: string): string | null {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

function buildStrapiRemotePatterns(): RemotePatterns {
  const patterns: RemotePatterns = [
    { protocol: "http", hostname: "localhost", port: "1337", pathname: "/uploads/**" },
    { protocol: "http", hostname: "cms", port: "1337", pathname: "/uploads/**" },
  ];

  const raw = process.env.STRAPI_URL;
  if (!raw) return patterns;

  try {
    const { protocol, hostname, port } = new URL(raw);
    if (hostname === "localhost" || hostname === "cms") return patterns;

    patterns.push({
      protocol: protocol.replace(":", "") as "http" | "https",
      hostname,
      port,
      pathname: "/uploads/**",
    });
    return patterns;
  } catch {
    return patterns;
  }
}

export default nextConfig;
