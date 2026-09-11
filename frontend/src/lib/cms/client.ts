// @spec-anchor: funcionales/institucional
// @spec-anchor: funcionales/galeria
//
// Cliente mínimo para la REST API de Strapi, compartido por las páginas de
// contenido que ya consumen el CMS. Deliberadamente tolerante a fallos:
// ningún content type que use este cliente existe todavía en Strapi (ver
// orden de trabajo en specs/README.md — 03-cms va después de 02-funcionales),
// así que un 404/conexión rechazada durante esta fase es esperado y no debe
// tumbar `next dev`/`next build` ni la página — ver `funcionales/redes-sociales`
// para el mismo criterio ("si falla, no se rompe la página") aplicado aquí
// también a las demás fuentes de contenido del CMS.

const STRAPI_URL = process.env.STRAPI_URL ?? "http://localhost:1337";

/** Segundos entre revalidaciones ISR — CMS-001 exige que un cambio de
 * contenido se refleje en menos de 60 segundos. */
export const CMS_REVALIDATE_SECONDS = 60;

/**
 * GET contra la REST API de Strapi. Devuelve `null` (en vez de lanzar) ante
 * cualquier error de red o respuesta no-OK, para que las páginas puedan
 * degradar a un estado vacío en lugar de romperse.
 */
export async function strapiFetch<T>(path: string): Promise<StrapiFetchResult<T>> {
  const url = `${STRAPI_URL}${path}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: CMS_REVALIDATE_SECONDS },
      headers: { Accept: "application/json" },
    });

    if (!res.ok) {
      console.warn(`[cms] ${url} respondió ${res.status} — usando fallback vacío.`);
      return { data: null, ok: false };
    }

    const json = (await res.json()) as { data: T };
    return { data: json.data, ok: true };
  } catch (error) {
    console.warn(`[cms] no se pudo contactar Strapi en ${url}:`, error);
    return { data: null, ok: false };
  }
}

export interface StrapiFetchResult<T> {
  data: T | null;
  ok: boolean;
}
