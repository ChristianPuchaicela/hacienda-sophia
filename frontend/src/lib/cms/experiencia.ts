// @spec-anchor: funcionales/catalogo-experiencias
import { strapiFetch } from "./client";
import type { StrapiMedia } from "./galeria";

export const EXPERIENCIA_ESTADOS = ["activa", "pausada", "agotada"] as const;
export type ExperienciaEstado = (typeof EXPERIENCIA_ESTADOS)[number];

export interface Experiencia {
  id: number;
  documentId: string;
  nombre: string;
  slug: string;
  /** Rich text (markdown) — mismo formato que Institucional.historia. */
  descripcion?: string | null;
  duracion_minutos?: number | null;
  precio: number;
  capacidad_maxima: number;
  imagenes: StrapiMedia[];
  /** Override manual del editor ("sin cupo" sin despublicar) — ver
   * criterio de aceptación de este spec. */
  disponible: boolean;
  estado: ExperienciaEstado;
}

/** Igual que `Ejemplar.estado_venta !== "vendido"`: la única regla de
 * negocio que exige el criterio de aceptación es "sin cupo → no se permite
 * reservar", no una taxonomía completa de estados en la UI pública. */
export function puedeReservarse(experiencia: Experiencia): boolean {
  return experiencia.disponible && experiencia.estado === "activa";
}

export function formatDuracion(minutos: number | null | undefined): string | null {
  if (!minutos) return null;
  if (minutos < 60) return `${minutos} min`;
  const horas = minutos / 60;
  return Number.isInteger(horas) ? `${horas} h` : `${horas.toFixed(1)} h`;
}

const STRAPI_URL = process.env.STRAPI_URL ?? "http://localhost:1337";

function resolveMediaUrl(url: string): string {
  return url.startsWith("/") ? `${STRAPI_URL}${url}` : url;
}

function resolveImagenes(imagenes: StrapiMedia[] | null | undefined): StrapiMedia[] {
  return (imagenes ?? []).map((imagen) => ({ ...imagen, url: resolveMediaUrl(imagen.url) }));
}

/** Listado completo para /experiencias — sin filtros en esta pasada, RF-003
 * no los pide (a diferencia de funcionales/catalogo-genetica). */
export async function getExperiencias(): Promise<Experiencia[]> {
  const { data } = await strapiFetch<Experiencia[]>(
    "/api/experiencias?populate=imagenes&sort=nombre:asc&pagination[pageSize]=100",
  );

  return (data ?? []).map((experiencia) => ({
    ...experiencia,
    imagenes: resolveImagenes(experiencia.imagenes),
  }));
}

/** Ficha individual para /experiencias/[slug]. */
export async function getExperienciaBySlug(slug: string): Promise<Experiencia | null> {
  const { data } = await strapiFetch<Experiencia[]>(
    `/api/experiencias?filters[slug][$eq]=${encodeURIComponent(slug)}&populate=imagenes`,
  );

  const experiencia = data?.[0];
  if (!experiencia) return null;

  return { ...experiencia, imagenes: resolveImagenes(experiencia.imagenes) };
}
