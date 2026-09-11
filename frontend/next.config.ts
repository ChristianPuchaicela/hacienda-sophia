// @spec-anchor: arquitectura/stack-y-hosting
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Build de producción autocontenido (node server + deps mínimas) — usado
  // por frontend/Dockerfile para no copiar node_modules completo a la imagen.
  output: "standalone",
};

export default nextConfig;
