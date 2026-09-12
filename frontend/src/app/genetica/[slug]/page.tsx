// @spec-anchor: funcionales/catalogo-genetica
// @spec-anchor: analytics/ga4-eventos
// @spec-anchor: funcionales/seo-tecnico
// @spec-anchor: diseno/sistema-tipografico
// @spec-anchor: diseno/sistema-de-color-y-espaciado
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getEjemplarBySlug } from "@/lib/cms/ejemplar";
import { getInstitucional } from "@/lib/cms/institucional";
import { EstadoVentaBadge } from "@/components/genetica/estado-venta-badge";
import { RichText } from "@/components/ui/rich-text";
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
    <div className="mx-auto w-full container px-4 py-12 md:py-20 sm:px-6">
      <ViewExperienceTracker
        itemId={ejemplar.documentId}
        itemName={ejemplar.nombre}
        itemCategory={ejemplar.tipo_producto}
      />
      <JsonLd data={buildEjemplarProductJsonLd(ejemplar)} />

      <div className="grid lg:grid-cols-[1.2fr_1fr] gap-12 lg:gap-20 items-start">
        
        {/* COLUMNA IZQUIERDA: Galería Visual */}
        <div className="space-y-4">
          {fotoPrincipal ? (
            <div className="relative aspect-[4/5] sm:aspect-square lg:aspect-[4/5] w-full overflow-hidden rounded-2xl border border-border shadow-sm">
              <Image
                src={fotoPrincipal.url}
                alt={fotoPrincipal.alternativeText || ejemplar.nombre}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 hover:scale-105"
                priority
              />
            </div>
          ) : (
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-border shadow-sm bg-muted flex items-center justify-center">
              <span className="text-muted-foreground font-medium">Imagen no disponible</span>
            </div>
          )}
          
          {otrasFotos.length > 0 ? (
            <div className="grid grid-cols-4 gap-4">
              {otrasFotos.map((foto) => (
                <div
                  key={foto.id}
                  className="relative aspect-square overflow-hidden rounded-xl border border-border shadow-sm group"
                >
                  <Image
                    src={foto.url}
                    alt={foto.alternativeText || ejemplar.nombre}
                    fill
                    sizes="(min-width: 1024px) 12vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {/* COLUMNA DERECHA: Ficha Técnica y Compra (Sticky) */}
        <div className="flex flex-col gap-10 lg:sticky lg:top-32">
          
          {/* Encabezado e Identidad */}
          <header className="space-y-4">
            <div className="flex items-center gap-3">
              <EstadoVentaBadge estado={ejemplar.estado_venta} />
              <span className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                {EJEMPLAR_TIPO_PRODUCTO_LABELS[ejemplar.tipo_producto]}
              </span>
            </div>
            
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight font-serif text-primary">
              {ejemplar.nombre}
            </h1>
            
            {(ejemplar.raza || ejemplar.categoria) && (
              <p className="text-lg md:text-xl text-foreground/80 leading-relaxed">
                {ejemplar.raza}
                {ejemplar.raza && ejemplar.categoria ? <span className="mx-2 opacity-50">·</span> : null}
                {ejemplar.categoria}
              </p>
            )}
          </header>

          {/* Caja de Cotización (Buy Box) */}
          <div className="rounded-2xl border border-border bg-zinc-50/50 p-6 sm:p-8 shadow-sm dark:bg-zinc-900/30">
            {puedeSolicitarCotizacion ? (
              whatsapp ? (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold tracking-tight">¿Te interesa este ejemplar?</h3>
                    <p className="text-sm md:text-base text-muted-foreground">
                      Contáctanos directamente por WhatsApp para recibir asesoría personalizada, conocer el precio y coordinar la compra.
                    </p>
                  </div>
                  <WhatsAppButton
                    numero={whatsapp.numero}
                    mensaje={`Hola, quiero cotizar el ejemplar genético: ${ejemplar.nombre}`}
                    label="Solicitar cotización"
                    className="w-full justify-center py-6 text-lg"
                  />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  El canal para solicitar cotización se publicará desde el panel de contenido.
                </p>
              )
            ) : (
              <div className="space-y-2">
                <h3 className="text-xl font-semibold tracking-tight">Ejemplar no disponible</h3>
                <p className="text-sm md:text-base text-muted-foreground">
                  Este ejemplar ya fue vendido. Esta ficha se mantiene publicada con fines informativos y de referencia genética.
                </p>
              </div>
            )}
          </div>

          {/* Secciones de Contenido: Palmarés y Genealogía */}
          <div className="space-y-12 pt-6">
            <section aria-labelledby="palmares-heading" className="space-y-6">
              <h2 id="palmares-heading" className="text-3xl font-serif font-bold tracking-tight flex items-center gap-4 text-primary">
                Palmarés
                <div className="h-[1px] flex-1 bg-border mt-2"></div>
              </h2>
              {ejemplar.palmares ? (
                <div className="prose prose-zinc dark:prose-invert max-w-none text-foreground/80">
                  <RichText text={ejemplar.palmares} />
                </div>
              ) : (
                <p className="text-muted-foreground italic text-sm">Sin registros de palmarés publicados.</p>
              )}
            </section>

            <section aria-labelledby="genealogia-heading" className="space-y-6">
              <h2 id="genealogia-heading" className="text-3xl font-serif font-bold tracking-tight flex items-center gap-4 text-primary">
                Genealogía
                <div className="h-[1px] flex-1 bg-border mt-2"></div>
              </h2>
              {ejemplar.genealogia ? (
                <div className="prose prose-zinc dark:prose-invert max-w-none text-foreground/80">
                  <RichText text={ejemplar.genealogia} />
                </div>
              ) : (
                <p className="text-muted-foreground italic text-sm">Sin registros genealógicos publicados.</p>
              )}
            </section>
          </div>

        </div>
      </div>
    </div>
  );
}
