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
}

const STRAPI_URL = process.env.STRAPI_URL ?? "http://localhost:1337";

function resolveMediaUrl(url: string): string {
  return url.startsWith("/") ? `${STRAPI_URL}${url}` : url;
}

function resolveFotos(fotos: StrapiMedia[] | null | undefined): StrapiMedia[] {
  return (fotos ?? []).map((foto) => ({ ...foto, url: resolveMediaUrl(foto.url) }));
}

/** Listado completo para /genetica — filtros (tipo, sexo, estado) se hacen
 * en memoria en el cliente, igual que funcionales/galeria. */
export async function getEjemplares(): Promise<Ejemplar[]> {
  const { data } = await strapiFetch<Ejemplar[]>(
    "/api/ejemplares?populate=fotos&sort=nombre:asc&pagination[pageSize]=100",
  );

  return (data ?? []).map((ejemplar) => ({ ...ejemplar, fotos: resolveFotos(ejemplar.fotos) }));
}

/** Ficha individual para /genetica/[slug]. */
export async function getEjemplarBySlug(slug: string): Promise<Ejemplar | null> {
  const { data } = await strapiFetch<Ejemplar[]>(
    `/api/ejemplares?filters[slug][$eq]=${encodeURIComponent(slug)}&populate=fotos`,
  );

  const ejemplar = data?.[0];
  if (!ejemplar) return null;

  return { ...ejemplar, fotos: resolveFotos(ejemplar.fotos) };
}
