// @spec-anchor: funcionales/institucional
import { strapiFetch } from "./client";
import type { Institucional } from "./types";

// `redes_sociales.whatsapp` es un componente anidado dentro de otro
// componente — un populate superficial (`populate=redes_sociales`) NO trae
// `whatsapp` (Strapi lo omite del todo, sin error). Verificado a mano contra
// una instancia real de Strapi con el schema de cms/src/api/institucional/:
// hace falta populate profundo específico en esa rama.
const POPULATE =
  "populate[valores]=*" +
  "&populate[hitos]=*" +
  "&populate[redes_sociales][populate][whatsapp]=*" +
  "&populate[ubicacion]=*";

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
