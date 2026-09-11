// @spec-anchor: arquitectura/stack-y-hosting
// @spec-anchor: funcionales/galeria
// @spec-anchor: no-funcionales/rendimiento-seo-seguridad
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
  // resuelva desde acá. No se agregó Content-Security-Policy: el sitio
  // carga fuentes de Google, GTM, medios de Strapi, embeds de Instagram/
  // Google Maps — una CSP mal ajustada rompe alguno de esos sin que se
  // note hasta producción; requiere su propia pasada dedicada y probada
  // contra cada página, no algo para meter de paso acá.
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
        ],
      },
    ];
  },
};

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
