import { strapiFetch } from "./client";
import type { StrapiMedia } from "./galeria";

export interface Testimonio {
  id: number;
  documentId: string;
  nombre_cliente: string;
  texto: string;
  calificacion?: number | null;
  foto?: StrapiMedia | null;
}

const STRAPI_URL = process.env.STRAPI_URL ?? "http://localhost:1337";

/** Prefija con STRAPI_URL las URLs relativas que devuelve Strapi (`/uploads/...`). */
function resolveMediaUrl(url: string): string {
  return url.startsWith("/") ? `${STRAPI_URL}${url}` : url;
}

/**
 * Obtiene la colección `Testimonio` desde Strapi.
 */
export async function getTestimonios(): Promise<Testimonio[]> {
  const { data } = await strapiFetch<Testimonio[]>(
    "/api/testimonios?populate=foto&pagination[pageSize]=100",
  );

  return (data ?? []).map((item) => ({
    ...item,
    foto: item.foto ? { ...item.foto, url: resolveMediaUrl(item.foto.url) } : null,
  }));
}
