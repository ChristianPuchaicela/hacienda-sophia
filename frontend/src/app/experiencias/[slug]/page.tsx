// @spec-anchor: funcionales/catalogo-experiencias
// @spec-anchor: analytics/ga4-eventos
// @spec-anchor: funcionales/seo-tecnico
// @spec-anchor: diseno/sistema-tipografico
// @spec-anchor: diseno/sistema-de-color-y-espaciado
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  formatDuracion,
  getExperienciaBySlug,
  puedeReservarse,
} from "@/lib/cms/experiencia";
import { getInstitucional } from "@/lib/cms/institucional";
import { DisponibilidadBadge } from "@/components/experiencias/disponibilidad-badge";
import { RichText } from "@/components/ui/rich-text";
import { WhatsAppButton } from "@/components/social/whatsapp-button";
import { ViewExperienceTracker } from "@/components/analytics/view-experience-tracker";
import { JsonLd } from "@/components/seo/json-ld";
import { buildExperienciaProductJsonLd } from "@/lib/seo/json-ld";
import { StaggerContainer, FadeIn, ScaleIn } from "@/components/ui/animated-content";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export async function generateMetadata(
  props: PageProps<"/experiencias/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const experiencia = await getExperienciaBySlug(slug);

  if (!experiencia) return { title: "Experiencia no encontrada" };

  const duracion = formatDuracion(experiencia.duracion_minutos);
  const description = duracion
    ? `Experiencia de ${duracion} en Hacienda Sophia.`
    : "Experiencia en Hacienda Sophia.";
  const imagenPrincipal = experiencia.imagenes[0]?.url;

  return {
    title: experiencia.nombre,
    description,
    alternates: { canonical: `/experiencias/${slug}` },
    openGraph: {
      title: experiencia.nombre,
      description,
      images: imagenPrincipal ? [imagenPrincipal] : undefined,
    },
  };
}

// auditoría 2026-09-17: ver nota en app/page.tsx.
export const dynamic = "force-dynamic";

export default async function ExperienciaPage(props: PageProps<"/experiencias/[slug]">) {
  const { slug } = await props.params;
  const [experiencia, institucional] = await Promise.all([
    getExperienciaBySlug(slug),
    getInstitucional(),
  ]);

  if (!experiencia) {
    notFound();
  }

  const whatsapp = institucional?.redes_sociales?.whatsapp;
  const disponible = puedeReservarse(experiencia);
  const duracion = formatDuracion(experiencia.duracion_minutos);
  const [imagenPrincipal, ...otrasImagenes] = experiencia.imagenes;

  return (
    <StaggerContainer className="mx-auto w-full page-gutter-x py-detail-fluid">
      <ViewExperienceTracker
        itemId={experiencia.documentId}
        itemName={experiencia.nombre}
        itemCategory="experiencia"
      />
      <JsonLd data={buildExperienciaProductJsonLd(experiencia)} />

      {/* Botón de regreso */}
      <FadeIn direction="down" delay={0.1} className="max-w-6xl mx-auto mb-6">
        <Link 
          href="/experiencias" 
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 px-4 py-2 rounded-full transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a experiencias
        </Link>
      </FadeIn>

      {/* HEADER: Centrado arriba para mejor distribución */}
      <FadeIn direction="up" delay={0.15} className="max-w-4xl mx-auto text-center space-y-4 mb-12">
        <div className="flex items-center justify-center gap-3">
          <DisponibilidadBadge experiencia={experiencia} />
          <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-primary">
            Tour / Experiencia
          </span>
        </div>
        
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight font-serif text-primary pb-1">
          {experiencia.nombre}
        </h1>
        
        <p className="text-lg text-muted-foreground font-medium flex flex-wrap justify-center items-center gap-3">
          {duracion && (
            <>
              <span>{duracion}</span>
              <span className="opacity-30">|</span>
            </>
          )}
          <span>hasta {experiencia.capacidad_maxima} {experiencia.capacidad_maxima === 1 ? "persona" : "personas"}</span>
        </p>
      </FadeIn>

      <div className="grid lg:grid-cols-12 gap-detail-fluid items-start max-w-6xl mx-auto">
        
        {/* COLUMNA IZQUIERDA: Galería Visual Controlada */}
        <div className="lg:col-span-5 space-y-6">
          <ScaleIn>
            {imagenPrincipal ? (
              <div className="relative aspect-square w-full max-w-md mx-auto overflow-hidden rounded-[2rem] border border-border shadow-xl bg-primary/5 dark:bg-primary/10">
                <Image
                  src={imagenPrincipal.url}
                  alt={imagenPrincipal.alternativeText || experiencia.nombre}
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
          
          {otrasImagenes.length > 0 ? (
            <FadeIn direction="up" delay={0.2} className="max-w-md mx-auto">
              <div className="grid grid-cols-4 gap-3">
                {otrasImagenes.map((imagen) => (
                  <div
                    key={imagen.id}
                    className="relative aspect-square overflow-hidden rounded-xl shadow-sm border border-border/50 group bg-zinc-100 dark:bg-zinc-800"
                  >
                    <Image
                      src={imagen.url}
                      alt={imagen.alternativeText || experiencia.nombre}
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

        {/* COLUMNA DERECHA: Ficha Técnica y Reserva */}
        <div className="lg:col-span-7 flex flex-col gap-8">
          
          {/* Caja de Reserva (Buy Box - Glassmorphism) */}
          <FadeIn direction="left" delay={0.2}>
            <div className="relative overflow-hidden rounded-2xl border border-primary/20 dark:border-primary/10 bg-primary/5 dark:bg-zinc-900/40 backdrop-blur-2xl p-buybox-fluid shadow-xl">
              {/* Subtle background glow */}
              <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
              
              <div className="relative z-10">
                {disponible ? (
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <div className="flex items-baseline gap-2 mb-4">
                          <span className="text-4xl font-bold text-foreground">
                            {new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" }).format(experiencia.precio)}
                          </span>
                          <span className="text-sm text-muted-foreground">/ persona</span>
                        </div>
                        <h3 className="text-xl font-semibold tracking-tight text-foreground">Reserva tu experiencia</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          Puedes proceder con el pago seguro en línea o contactarnos por WhatsApp para más detalles.
                        </p>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <Link
                          href={`/pagos/experiencia/${experiencia.slug}`}
                          className="flex-1 inline-flex items-center justify-center px-6 py-3.5 text-sm font-semibold rounded-xl text-primary-foreground bg-primary hover:bg-primary/90 shadow-lg shadow-primary/30 transition-all duration-300"
                        >
                          Proceder al Pago
                        </Link>
                        {whatsapp && (
                          <WhatsAppButton
                            numero={whatsapp.numero}
                            mensaje={`Hola, quiero información sobre la experiencia: ${experiencia.nombre}`}
                            label="Consultar"
                            className="flex-1 justify-center py-3.5 text-sm rounded-xl border border-primary/30 bg-transparent text-primary hover:bg-primary/5 dark:hover:bg-primary/10 transition-all duration-300"
                          />
                        )}
                      </div>
                    </div>
                ) : (
                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold tracking-tight text-foreground">Sin disponibilidad</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Esta experiencia no cuenta con fechas abiertas por el momento. Mantente atento a nuestras redes para próximas aperturas.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </FadeIn>

          {/* Secciones de Contenido: Descripción */}
          <div className="pt-4">
            <FadeIn direction="up" delay={0.3}>
              <section aria-labelledby="descripcion-heading" className="space-y-4">
                <h2 id="descripcion-heading" className="text-xl font-serif font-bold tracking-tight flex items-center gap-3 text-foreground">
                  Descripción del recorrido
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-primary/30 to-transparent dark:from-primary/20"></div>
                </h2>
                {experiencia.descripcion ? (
                  <div className="prose prose-sm prose-zinc dark:prose-invert max-w-none text-muted-foreground leading-relaxed">
                    <RichText text={experiencia.descripcion} />
                  </div>
                ) : (
                  <p className="text-muted-foreground/60 italic text-sm">Sin descripción publicada.</p>
                )}
              </section>
            </FadeIn>
          </div>

        </div>
      </div>
    </StaggerContainer>
  );
}
