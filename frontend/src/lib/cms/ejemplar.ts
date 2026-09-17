// @spec-anchor: funcionales/catalogo-genetica
import { strapiFetch } from "./client";
import type { StrapiMedia } from "./galeria";

export const EJEMPLAR_SEXOS = ["macho", "hembra"] as const;
export type EjemplarSexo = (typeof EJEMPLAR_SEXOS)[number];

export const EJEMPLAR_TIPOS_PRODUCTO = ["toro", "novilla", "semen", "embrion"] as const;
export type EjemplarTipoProducto = (typeof EJEMPLAR_TIPOS_PRODUCTO)[number];
export const EJEMPLAR_TIPO_PRODUCTO_LABELS: Record<EjemplarTipoProducto, string> = {
  toro: "Toro",
  novilla: "Novilla",
  semen: "Semen",
  embrion: "Embrión",
};

export const EJEMPLAR_ESTADOS_VENTA = ["disponible", "reservado", "vendido"] as const;
export type EjemplarEstadoVenta = (typeof EJEMPLAR_ESTADOS_VENTA)[number];
export const EJEMPLAR_ESTADO_VENTA_LABELS: Record<EjemplarEstadoVenta, string> = {
  disponible: "Disponible",
  reservado: "Reservado",
  vendido: "Vendido",
};

export interface Ejemplar {
  id: number;
  documentId: string;
  nombre: string;
  slug: string;
  raza?: string | null;
  sexo: EjemplarSexo;
  categoria?: string | null;
  tipo_producto: EjemplarTipoProducto;
  /** Rich text (markdown) — mismo formato que Institucional.historia. */
  palmares?: string | null;
  genealogia?: string | null;
  fotos: StrapiMedia[];
  estado_venta: EjemplarEstadoVenta;
  precio?: number;
  /** funcionales/galeria (auditoría 2026-09-17): `false` = ejemplar de
   * exhibición, no se vende — vive en /galeria/[slug] en vez de
   * /genetica/[slug]. Default `true` en el CMS (ver schema de Strapi). */
  en_venta: boolean;
}

const STRAPI_URL = process.env.STRAPI_URL ?? "http://localhost:1337";

function resolveMediaUrl(url: string): string {
  return url.startsWith("/") ? `${STRAPI_URL}${url}` : url;
}

function resolveFotos(fotos: StrapiMedia[] | null | undefined): StrapiMedia[] {
  return (fotos ?? []).map((foto) => ({ ...foto, url: resolveMediaUrl(foto.url) }));
}

/** Listado completo para /genetica — solo ejemplares en venta (`en_venta`);
 * los de exhibición viven en /galeria, ver `getEjemplaresGaleria`. Filtros
 * (tipo, sexo, estado) se hacen en memoria en el cliente, igual que
 * funcionales/galeria. */
export async function getEjemplares(): Promise<Ejemplar[]> {
  const { data } = await strapiFetch<Ejemplar[]>(
    "/api/ejemplares?filters[en_venta][$eq]=true&populate=fotos&sort=nombre:asc&pagination[pageSize]=100",
  );

  return (data ?? []).map((ejemplar) => ({ ...ejemplar, fotos: resolveFotos(ejemplar.fotos) }));
}

/** funcionales/galeria (auditoría 2026-09-17): listado para /galeria —
 * ejemplares que la hacienda tiene pero no vende (`en_venta=false`), solo
 * de exhibición. Reemplaza a la galería de fotos por categoría/año/feria. */
export async function getEjemplaresGaleria(): Promise<Ejemplar[]> {
  const { data } = await strapiFetch<Ejemplar[]>(
    "/api/ejemplares?filters[en_venta][$eq]=false&populate=fotos&sort=nombre:asc&pagination[pageSize]=100",
  );

  return (data ?? []).map((ejemplar) => ({ ...ejemplar, fotos: resolveFotos(ejemplar.fotos) }));
}

/** Ficha individual para /genetica/[slug] o /galeria/[slug] — cada página
 * valida `en_venta` para el lado que le corresponde (ver notFound() en cada
 * page.tsx) en vez de duplicar este fetch. */
export async function getEjemplarBySlug(slug: string): Promise<Ejemplar | null> {
  const { data } = await strapiFetch<Ejemplar[]>(
    `/api/ejemplares?filters[slug][$eq]=${encodeURIComponent(slug)}&populate=fotos`,
  );

  const ejemplar = data?.[0];
  if (!ejemplar) return null;

  return { ...ejemplar, fotos: resolveFotos(ejemplar.fotos) };
}
