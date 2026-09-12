import { strapiFetch } from "./client";

export interface Faq {
  id: number;
  documentId: string;
  pregunta: string;
  respuesta: string;
  categoria?: string | null;
}

/**
 * Obtiene la colección `Faq` desde Strapi.
 */
export async function getFaqs(): Promise<Faq[]> {
  const { data } = await strapiFetch<Faq[]>(
    "/api/faqs?pagination[pageSize]=100",
  );

  return data ?? [];
}
