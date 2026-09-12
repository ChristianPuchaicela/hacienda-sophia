import { strapiFetch } from "./client";
import type { StrapiMedia } from "./galeria";

export interface Certificacion {
  id: number;
  documentId: string;
  nombre: string;
  entidad_emisora?: string | null;
  fecha?: string | null;
  imagen_sello: StrapiMedia | null;
  descripcion?: string | null;
}

const STRAPI_URL = process.env.STRAPI_URL ?? "http://localhost:1337";

/** Prefija con STRAPI_URL las URLs relativas que devuelve Strapi (`/uploads/...`). */
function resolveMediaUrl(url: string): string {
  return url.startsWith("/") ? `${STRAPI_URL}${url}` : url;
}

/**
 * Obtiene la colección `Certificacion` desde Strapi.
 */
export async function getCertificaciones(): Promise<Certificacion[]> {
  const { data } = await strapiFetch<Certificacion[]>(
    "/api/certificaciones?populate=imagen_sello&sort=fecha:desc&pagination[pageSize]=100",
  );

  return (data ?? []).map((item) => ({
    ...item,
    imagen_sello: item.imagen_sello ? { ...item.imagen_sello, url: resolveMediaUrl(item.imagen_sello.url) } : null,
  }));
}
