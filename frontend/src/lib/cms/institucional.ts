// @spec-anchor: funcionales/institucional
import { strapiFetch } from "./client";
import type { Institucional } from "./types";

const POPULATE = "populate=valores,hitos,redes_sociales,ubicacion";

/**
 * Obtiene el Single Type `Institucional` desde Strapi.
 *
 * Devuelve `null` mientras el content type no exista en el CMS (ver
 * specs/03-cms/content-types.md, todavía `draft`) o si Strapi no responde —
 * las páginas que consumen esto deben degradar a un estado vacío, nunca
 * hardcodear el contenido institucional como reemplazo (ver "Notas técnicas"
 * en specs/02-funcionales/institucional.md).
 */
export async function getInstitucional(): Promise<Institucional | null> {
  const { data } = await strapiFetch<Institucional>(`/api/institucional?${POPULATE}`);
  return data;
}
