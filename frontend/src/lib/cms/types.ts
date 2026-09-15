// @spec-anchor: funcionales/institucional
//
// Formas de datos que expone Strapi (CMS) para el content type `Institucional`
// (ver specs/03-cms/content-types.md). Strapi 5 aplana los atributos
// directamente sobre `data` (ya no hay `data.attributes` como en Strapi 4).
import type { StrapiMedia } from "./galeria";

/** Envoltorio genérico de una respuesta REST de Strapi. */
export interface StrapiResponse<T> {
  data: T | null;
  meta: Record<string, unknown>;
}

export interface InstitucionalValor {
  id: number;
  titulo: string;
  descripcion: string;
  /** Opcional (ver cms/src/components/compartido/valor.json) — sin ella,
   * `ValoresGrid` cae a una foto genérica de respaldo. */
  imagen?: StrapiMedia | null;
}

export interface InstitucionalHito {
  id: number;
  anio: number;
  titulo: string;
  descripcion: string;
}

export interface InstitucionalRedesSociales {
  whatsapp?: {
    numero: string;
    mensaje?: string;
  };
  instagram?: string;
  tiktok?: string;
  facebook?: string;
}

/**
 * Ubicación con mapa embebido — requerida por RF-001/RF-002 pero no listada
 * todavía como campo propio en specs/03-cms/content-types.md; se agregó ahí
 * al detectar el hueco durante esta implementación.
 */
export interface InstitucionalUbicacion {
  direccion?: string;
  mapa_embed_url?: string;
}

export interface Institucional {
  id: number;
  documentId: string;
  /** Rich text de Strapi. Se modela como texto plano con párrafos separados
   * por línea en blanco; si en 03-cms se define como el editor "Blocks" de
   * Strapi, este tipo y su render deberán actualizarse para usar
   * `@strapi/blocks-react-renderer`. */
  historia: string;
  vision: string;
  mision: string;
  valores: InstitucionalValor[];
  hitos: InstitucionalHito[];
  redes_sociales?: InstitucionalRedesSociales;
  ubicacion?: InstitucionalUbicacion;
  publishedAt: string | null;
}
