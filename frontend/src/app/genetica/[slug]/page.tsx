// @spec-anchor: funcionales/catalogo-genetica
// @spec-anchor: analytics/ga4-eventos
// @spec-anchor: funcionales/seo-tecnico
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getEjemplarBySlug } from "@/lib/cms/ejemplar";
import { getInstitucional } from "@/lib/cms/institucional";
import { EstadoVentaBadge } from "@/components/genetica/estado-venta-badge";
import { RichText } from "@/components/ui/rich-text";
import { EmptyState } from "@/components/ui/empty-state";
import { WhatsAppButton } from "@/components/social/whatsapp-button";
import { ViewExperienceTracker } from "@/components/analytics/view-experience-tracker";
import { JsonLd } from "@/components/seo/json-ld";
import { buildEjemplarProductJsonLd } from "@/lib/seo/json-ld";
import { EJEMPLAR_TIPO_PRODUCTO_LABELS } from "@/lib/cms/ejemplar";

export async function generateMetadata(props: PageProps<"/genetica/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const ejemplar = await getEjemplarBySlug(slug);

  if (!ejemplar) return { title: "Ejemplar no encontrado" };

  const description = `${EJEMPLAR_TIPO_PRODUCTO_LABELS[ejemplar.tipo_producto]} — ${ejemplar.raza ?? "genética Brahman"}.`;
  const imagenPrincipal = ejemplar.fotos[0]?.url;

  return {
    title: ejemplar.nombre,
    description,
    openGraph: {
      title: ejemplar.nombre,
      description,
      images: imagenPrincipal ? [imagenPrincipal] : undefined,
    },
  };
}

export default async function EjemplarPage(props: PageProps<"/genetica/[slug]">) {
  const { slug } = await props.params;
  const [ejemplar, institucional] = await Promise.all([
    getEjemplarBySlug(slug),
    getInstitucional(),
  ]);

  if (!ejemplar) {
    notFound();
  }

  const whatsapp = institucional?.redes_sociales?.whatsapp;
  const puedeSolicitarCotizacion = ejemplar.estado_venta !== "vendido";
  const [fotoPrincipal, ...otrasFotos] = ejemplar.fotos;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8 px-4 py-12 sm:px-6 sm:py-16">
      <ViewExperienceTracker
        itemId={ejemplar.documentId}
        itemName={ejemplar.nombre}
        itemCategory={ejemplar.tipo_producto}
      />
      <JsonLd data={buildEjemplarProductJsonLd(ejemplar)} />
      <header className="space-y-3">
        <EstadoVentaBadge estado={ejemplar.estado_venta} />
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{ejemplar.nombre}</h1>
        <p className="text-muted-foreground">
          {EJEMPLAR_TIPO_PRODUCTO_LABELS[ejemplar.tipo_producto]}
          {ejemplar.raza ? ` · ${ejemplar.raza}` : ""}
          {ejemplar.categoria ? ` · ${ejemplar.categoria}` : ""}
        </p>
      </header>

      {fotoPrincipal ? (
        <div className="space-y-2">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-border">
            <Image
              src={fotoPrincipal.url}
              alt={fotoPrincipal.alternativeText || ejemplar.nombre}
              fill
              sizes="(min-width: 1024px) 768px, 100vw"
              className="object-cover"
              priority
            />
          </div>
          {otrasFotos.length > 0 ? (
            <div className="grid grid-cols-4 gap-2">
              {otrasFotos.map((foto) => (
                <div
                  key={foto.id}
                  className="relative aspect-square overflow-hidden rounded-md border border-border"
                >
                  <Image
                    src={foto.url}
                    alt={foto.alternativeText || ejemplar.nombre}
                    fill
                    sizes="25vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-4">
        {puedeSolicitarCotizacion ? (
          whatsapp ? (
            <WhatsAppButton
              numero={whatsapp.numero}
              mensaje={`Hola, quiero cotizar: ${ejemplar.nombre}`}
              label="Solicitar cotización"
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              El canal para solicitar cotización se publicará desde el panel de contenido.
            </p>
          )
        ) : (
          <p className="text-sm text-muted-foreground">
            Este ejemplar ya fue vendido — esta ficha es solo informativa.
          </p>
        )}
      </div>

      <section aria-labelledby="palmares-heading" className="space-y-3">
        <h2 id="palmares-heading" className="text-xl font-semibold tracking-tight">
          Palmarés
        </h2>
        {ejemplar.palmares ? (
          <RichText text={ejemplar.palmares} />
        ) : (
          <EmptyState title="Sin palmarés publicado" />
        )}
      </section>

      <section aria-labelledby="genealogia-heading" className="space-y-3">
        <h2 id="genealogia-heading" className="text-xl font-semibold tracking-tight">
          Genealogía
        </h2>
        {ejemplar.genealogia ? (
          <RichText text={ejemplar.genealogia} />
        ) : (
          <EmptyState title="Sin genealogía publicada" />
        )}
      </section>
    </div>
  );
}
