// @spec-anchor: arquitectura/stack-y-hosting
// @spec-anchor: funcionales/galeria
import type { NextConfig } from "next";

type RemotePatterns = Required<NonNullable<NextConfig["images"]>>["remotePatterns"];

const nextConfig: NextConfig = {
  // Build de producción autocontenido (node server + deps mínimas) — usado
  // por frontend/Dockerfile para no copiar node_modules completo a la imagen.
  output: "standalone",
  images: {
    // Hosts desde donde `next/image` puede servir medios subidos en Strapi
    // (ver frontend/src/lib/cms/galeria.ts). Cubre desarrollo local, la red
    // interna de docker-compose y, si STRAPI_URL apunta a un dominio real
    // (producción), ese host también.
    remotePatterns: buildStrapiRemotePatterns(),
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
