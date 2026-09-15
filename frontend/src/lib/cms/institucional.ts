// @spec-anchor: funcionales/institucional
import { strapiFetch } from "./client";
import type { Institucional } from "./types";

const STRAPI_URL = process.env.STRAPI_URL ?? "http://localhost:1337";

function resolveMediaUrl(url: string): string {
  return url.startsWith("/") ? `${STRAPI_URL}${url}` : url;
}

// `redes_sociales.whatsapp` es un componente anidado dentro de otro
// componente — un populate superficial (`populate=redes_sociales`) NO trae
// `whatsapp` (Strapi lo omite del todo, sin error). Verificado a mano contra
// una instancia real de Strapi con el schema de cms/src/api/institucional/:
// hace falta populate profundo específico en esa rama. Mismo motivo para
// `valores.imagen` (campo media agregado después, ver
// cms/src/components/compartido/valor.json): `populate[valores]=*` no basta
// para traer un media anidado dentro del componente, hace falta el
// populate explícito de esa rama también.
const POPULATE =
  "populate[valores][populate]=*" +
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
  if (!data) return null;

  return {
    ...data,
    valores: (data.valores ?? []).map((valor) => ({
      ...valor,
      imagen: valor.imagen ? { ...valor.imagen, url: resolveMediaUrl(valor.imagen.url) } : null,
    })),
  };
}
