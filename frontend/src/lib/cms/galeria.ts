// @spec-anchor: funcionales/galeria
import { strapiFetch } from "./client";

/** RF-005: categorías fijas del filtro (ver specs/02-funcionales/galeria.md). */
export const GALERIA_CATEGORIAS = [
  "campeones",
  "hacienda",
  "experiencias",
  "eventos",
] as const;

export type GaleriaCategoria = (typeof GALERIA_CATEGORIAS)[number];

export const GALERIA_CATEGORIA_LABELS: Record<GaleriaCategoria, string> = {
  campeones: "Campeones",
  hacienda: "Hacienda",
  experiencias: "Experiencias",
  eventos: "Eventos",
};

/** Forma (aplanada, Strapi 5) de un archivo de medios. */
export interface StrapiMedia {
  id: number;
  url: string;
  alternativeText?: string | null;
  width?: number | null;
  height?: number | null;
}

export interface GaleriaItem {
  id: number;
  documentId: string;
  categoria: GaleriaCategoria;
  anio: number;
  feria?: string | null;
  destacado: boolean;
  archivo: StrapiMedia | null;
}

const STRAPI_URL = process.env.STRAPI_URL ?? "http://localhost:1337";

/** Prefija con STRAPI_URL las URLs relativas que devuelve Strapi (`/uploads/...`). */
function resolveMediaUrl(url: string): string {
  return url.startsWith("/") ? `${STRAPI_URL}${url}` : url;
}

/**
 * Obtiene la colección `GaleriaItem` desde Strapi. Igual que
 * `getInstitucional`, devuelve un arreglo vacío (nunca lanza) mientras el
 * content type no exista todavía en el CMS — ver specs/03-cms/content-types.md.
 */
export async function getGaleriaItems(): Promise<GaleriaItem[]> {
  const { data } = await strapiFetch<GaleriaItem[]>(
    "/api/galeria-items?populate=archivo&sort=anio:desc&pagination[pageSize]=100",
  );

  return (data ?? []).map((item) => ({
    ...item,
    archivo: item.archivo ? { ...item.archivo, url: resolveMediaUrl(item.archivo.url) } : null,
  }));
}
