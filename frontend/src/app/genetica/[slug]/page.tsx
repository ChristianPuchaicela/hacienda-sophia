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
import { StaggerContainer, FadeIn, ScaleIn } from "@/components/ui/animated-content";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export async function generateMetadata(props: PageProps<"/genetica/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const ejemplar = await getEjemplarBySlug(slug);

  if (!ejemplar || !ejemplar.en_venta) return { title: "Ejemplar no encontrado" };

  const description = `${EJEMPLAR_TIPO_PRODUCTO_LABELS[ejemplar.tipo_producto]} — ${ejemplar.raza ?? "genética Brahman"}.`;
  const imagenPrincipal = ejemplar.fotos[0]?.url;

  return {
    title: ejemplar.nombre,
    description,
    alternates: { canonical: `/genetica/${slug}` },
    openGraph: {
      title: ejemplar.nombre,
      description,
      images: imagenPrincipal ? [imagenPrincipal] : undefined,
    },
  };
}

// auditoría 2026-09-17: ver nota en app/page.tsx.
export const dynamic = "force-dynamic";

export default async function EjemplarPage(props: PageProps<"/genetica/[slug]">) {
  const { slug } = await props.params;
  const [ejemplar, institucional] = await Promise.all([
    getEjemplarBySlug(slug),
    getInstitucional(),
  ]);

  // funcionales/galeria (auditoría 2026-09-17): un ejemplar de exhibición
  // (en_venta=false) no tiene ficha de venta — vive en /galeria/[slug].
  if (!ejemplar || !ejemplar.en_venta) {
    notFound();
  }

  const whatsapp = institucional?.redes_sociales?.whatsapp;
  const puedeSolicitarCotizacion = ejemplar.estado_venta !== "vendido";
  const [fotoPrincipal, ...otrasFotos] = ejemplar.fotos;

  return (
    <StaggerContainer className="mx-auto w-full page-gutter-x py-detail-fluid">
      <ViewExperienceTracker
        itemId={ejemplar.documentId}
        itemName={ejemplar.nombre}
        itemCategory={ejemplar.tipo_producto}
      />
      <JsonLd data={buildEjemplarProductJsonLd(ejemplar)} />

      {/* Botón de regreso */}
      <FadeIn direction="down" delay={0.1} className="max-w-6xl mx-auto mb-6">
        <Link
          href="/genetica"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 px-4 py-2 rounded-full transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al catálogo
        </Link>
      </FadeIn>

      {/* HEADER: Centrado arriba para mejor distribución */}
      <FadeIn direction="up" delay={0.15} className="max-w-4xl mx-auto text-center space-y-4 mb-12">
        <div className="flex items-center justify-center gap-3">
          <EstadoVentaBadge estado={ejemplar.estado_venta} />
          <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-primary/80">
            {EJEMPLAR_TIPO_PRODUCTO_LABELS[ejemplar.tipo_producto]}
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight font-serif text-foreground bg-gradient-to-br from-primary to-primary/60 bg-clip-text text-transparent pb-1">
          {ejemplar.nombre}
        </h1>

        {(ejemplar.raza || ejemplar.categoria) && (
          <p className="text-lg text-muted-foreground font-medium flex items-center justify-center gap-3">
            {ejemplar.raza}
            {ejemplar.raza && ejemplar.categoria ? <span className="opacity-30">|</span> : null}
            <span className="text-foreground/70">{ejemplar.categoria}</span>
          </p>
        )}
      </FadeIn>

      <div className="grid lg:grid-cols-12 gap-detail-fluid items-start max-w-6xl mx-auto">

        {/* COLUMNA IZQUIERDA: Galería Visual Controlada */}
        <div className="lg:col-span-5 space-y-6">
          <ScaleIn>
            {fotoPrincipal ? (
              <div className="relative aspect-square w-full max-w-md mx-auto overflow-hidden rounded-[2rem] border border-border shadow-xl bg-zinc-50 dark:bg-zinc-900/50">
                <Image
                  src={fotoPrincipal.url}
                  alt={fotoPrincipal.alternativeText || ejemplar.nombre}
                  fill
                  sizes="(min-width: 1024px) 33vw, 100vw"
                  className="object-cover transition-transform duration-1000 hover:scale-105 ease-out"
                  priority
                />
              </div>
            ) : (
              <div className="relative aspect-square w-full max-w-md mx-auto overflow-hidden rounded-[2rem] border border-border shadow-sm bg-muted flex items-center justify-center">
                <span className="text-muted-foreground font-medium">Imagen no disponible</span>
              </div>
            )}
          </ScaleIn>

          {otrasFotos.length > 0 ? (
            <FadeIn direction="up" delay={0.2} className="max-w-md mx-auto">
              <div className="grid grid-cols-4 gap-3">
                {otrasFotos.map((foto) => (
                  <div
                    key={foto.id}
                    className="relative aspect-square overflow-hidden rounded-xl shadow-sm border border-border/50 group bg-zinc-100 dark:bg-zinc-800"
                  >
                    <Image
                      src={foto.url}
                      alt={foto.alternativeText || ejemplar.nombre}
                      fill
                      sizes="(min-width: 1024px) 10vw, 25vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-110 ease-out"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-500" />
                  </div>
                ))}
              </div>
            </FadeIn>
          ) : null}
        </div>

        {/* COLUMNA DERECHA: Ficha Técnica y Compra */}
        <div className="lg:col-span-7 flex flex-col gap-8">

          {/* Caja de Cotización (Buy Box - Glassmorphism) */}
          <FadeIn direction="left" delay={0.2}>
            <div className="relative overflow-hidden rounded-2xl border border-white/20 dark:border-white/10 bg-white/40 dark:bg-zinc-900/40 backdrop-blur-2xl p-buybox-fluid shadow-xl">
              {/* Subtle background glow */}
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10">
                {puedeSolicitarCotizacion ? (
                    <div className="space-y-6">
                      <div className="space-y-2">
                        {ejemplar.precio ? (
                          <div className="flex items-baseline gap-2 mb-4">
                            <span className="text-4xl font-bold text-foreground">
                              {new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" }).format(ejemplar.precio)}
                            </span>
                          </div>
                        ) : null}
                        <h3 className="text-xl font-semibold tracking-tight text-foreground">¿Te interesa este ejemplar?</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          Puedes proceder con el pago seguro en línea o contactarnos directamente por WhatsApp para recibir asesoría personalizada.
                        </p>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <Link
                          href={`/pagos/genetica/${ejemplar.slug}`}
                          className="flex-1 inline-flex items-center justify-center px-6 py-3.5 text-sm font-semibold rounded-xl text-primary-foreground bg-primary hover:bg-primary/90 shadow-lg shadow-primary/30 transition-all duration-300"
                        >
                          Proceder al Pago
                        </Link>
                        {whatsapp && (
                          <WhatsAppButton
                            numero={whatsapp.numero}
                            mensaje={`Hola, quiero cotizar el ejemplar genético: ${ejemplar.nombre}`}
                            label="Consultar"
                            className="flex-1 justify-center py-3.5 text-sm rounded-xl border border-primary/30 bg-transparent text-primary hover:bg-primary/5 transition-all duration-300"
                          />
                        )}
                      </div>
                    </div>
                ) : (
                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold tracking-tight text-foreground">Ejemplar no disponible</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Este ejemplar ya fue vendido. Esta ficha se mantiene publicada con fines informativos y de referencia genética.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </FadeIn>

          {/* Secciones de Contenido: Palmarés y Genealogía */}
          <div className="grid sm:grid-cols-2 gap-8 pt-4">
            <FadeIn direction="up" delay={0.3}>
              <section aria-labelledby="palmares-heading" className="space-y-4">
                <h2 id="palmares-heading" className="text-xl font-serif font-bold tracking-tight flex items-center gap-3 text-foreground">
                  Palmarés
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-border to-transparent"></div>
                </h2>
                {ejemplar.palmares ? (
                  <div className="prose prose-sm prose-zinc dark:prose-invert max-w-none text-muted-foreground leading-relaxed">
                    <RichText text={ejemplar.palmares} />
                  </div>
                ) : (
                  <p className="text-muted-foreground/60 italic text-sm">Sin registros de palmarés publicados.</p>
                )}
              </section>
            </FadeIn>

            <FadeIn direction="up" delay={0.4}>
              <section aria-labelledby="genealogia-heading" className="space-y-4">
                <h2 id="genealogia-heading" className="text-xl font-serif font-bold tracking-tight flex items-center gap-3 text-foreground">
                  Genealogía
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-border to-transparent"></div>
                </h2>
                {ejemplar.genealogia ? (
                  <div className="prose prose-sm prose-zinc dark:prose-invert max-w-none text-muted-foreground leading-relaxed">
                    <RichText text={ejemplar.genealogia} />
                  </div>
                ) : (
                  <p className="text-muted-foreground/60 italic text-sm">Sin registros genealógicos publicados.</p>
                )}
              </section>
            </FadeIn>
          </div>

        </div>
      </div>
    </StaggerContainer>
  );
}
