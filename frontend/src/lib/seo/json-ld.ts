// @spec-anchor: funcionales/seo-tecnico
import { SITE_URL } from "./site";
import type { Institucional } from "@/lib/cms/types";
import type { Ejemplar } from "@/lib/cms/ejemplar";

/** Elimina claves `undefined`/vacías — JSON-LD no debería declarar
 * propiedades sin valor real. */
function prune<T extends Record<string, unknown>>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value !== undefined && value !== null && value !== ""),
  ) as T;
}

/** `LocalBusiness` a nivel de sitio — ver criterios de aceptación de
 * funcionales/seo-tecnico. Se arma con lo que ya carga Institucional; los
 * campos ausentes simplemente no se incluyen (nunca inventados). */
export function buildOrganizationJsonLd(institucional: Institucional | null) {
  const redes = institucional?.redes_sociales;
  const sameAs = [redes?.instagram, redes?.tiktok, redes?.facebook].filter(
    (url): url is string => Boolean(url),
  );

  return prune({
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "Hacienda Sophia",
    url: SITE_URL,
    telephone: redes?.whatsapp?.numero,
    address: institucional?.ubicacion?.direccion
      ? prune({ "@type": "PostalAddress", streetAddress: institucional.ubicacion.direccion })
      : undefined,
    sameAs: sameAs.length > 0 ? sameAs : undefined,
  });
}

const ESTADO_VENTA_A_DISPONIBILIDAD: Record<Ejemplar["estado_venta"], string> = {
  disponible: "https://schema.org/InStock",
  reservado: "https://schema.org/LimitedAvailability",
  vendido: "https://schema.org/SoldOut",
};

/**
 * `Product` para la ficha de un Ejemplar (`/genetica/[slug]`). Sin
 * `offers.price` a propósito: no hay precio de lista (el flujo es
 * "solicitar cotización"), y no se inventa uno para completar el schema.
 */
export function buildEjemplarProductJsonLd(ejemplar: Ejemplar) {
  return prune({
    "@context": "https://schema.org",
    "@type": "Product",
    name: ejemplar.nombre,
    category: ejemplar.tipo_producto,
    description: ejemplar.raza ? `${ejemplar.raza} — ${ejemplar.categoria ?? ""}`.trim() : undefined,
    image: ejemplar.fotos.length > 0 ? ejemplar.fotos.map((foto) => foto.url) : undefined,
    brand: { "@type": "Brand", name: "Hacienda Sophia" },
    offers: prune({
      "@type": "Offer",
      availability: ESTADO_VENTA_A_DISPONIBILIDAD[ejemplar.estado_venta],
      url: `${SITE_URL}/genetica/${ejemplar.slug}`,
    }),
  });
}
