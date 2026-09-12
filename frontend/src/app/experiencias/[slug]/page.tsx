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
    openGraph: {
      title: experiencia.nombre,
      description,
      images: imagenPrincipal ? [imagenPrincipal] : undefined,
    },
  };
}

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
    <div className="mx-auto w-full container px-4 py-12 md:py-20 sm:px-6">
      <ViewExperienceTracker
        itemId={experiencia.documentId}
        itemName={experiencia.nombre}
        itemCategory="experiencia"
      />
      <JsonLd data={buildExperienciaProductJsonLd(experiencia)} />

      <div className="grid lg:grid-cols-[1.2fr_1fr] gap-12 lg:gap-20 items-start">
        
        {/* COLUMNA IZQUIERDA: Galería Visual */}
        <div className="space-y-4">
          {imagenPrincipal ? (
            <div className="relative aspect-[4/5] sm:aspect-square lg:aspect-[4/5] w-full overflow-hidden rounded-2xl border border-border shadow-sm">
              <Image
                src={imagenPrincipal.url}
                alt={imagenPrincipal.alternativeText || experiencia.nombre}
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
          
          {otrasImagenes.length > 0 ? (
            <div className="grid grid-cols-4 gap-4">
              {otrasImagenes.map((imagen) => (
                <div
                  key={imagen.id}
                  className="relative aspect-square overflow-hidden rounded-xl border border-border shadow-sm group"
                >
                  <Image
                    src={imagen.url}
                    alt={imagen.alternativeText || experiencia.nombre}
                    fill
                    sizes="(min-width: 1024px) 12vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {/* COLUMNA DERECHA: Ficha Técnica y Reserva (Sticky) */}
        <div className="flex flex-col gap-10 lg:sticky lg:top-32">
          
          {/* Encabezado e Identidad */}
          <header className="space-y-4">
            <div className="flex items-center gap-3">
              <DisponibilidadBadge experiencia={experiencia} />
              <span className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                Tour / Experiencia
              </span>
            </div>
            
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight font-serif text-primary">
              {experiencia.nombre}
            </h1>
            
            <p className="text-lg md:text-xl text-foreground/80 leading-relaxed">
              {duracion ? `${duracion} · ` : ""}
              {new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" }).format(experiencia.precio)}{" "}
              · hasta {experiencia.capacidad_maxima} {experiencia.capacidad_maxima === 1 ? "persona" : "personas"}
            </p>
          </header>

          {/* Caja de Reserva (Buy Box) */}
          <div className="rounded-2xl border border-border bg-zinc-50/50 p-6 sm:p-8 shadow-sm dark:bg-zinc-900/30">
            {disponible ? (
              whatsapp ? (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold tracking-tight">Reserva tu experiencia</h3>
                    <p className="text-sm md:text-base text-muted-foreground">
                      Contáctanos por WhatsApp para consultar fechas disponibles, coordinar detalles y asegurar tu lugar en Hacienda Sophia.
                    </p>
                  </div>
                  <WhatsAppButton
                    numero={whatsapp.numero}
                    mensaje={`Hola, quiero reservar la experiencia: ${experiencia.nombre}`}
                    label="Reservar por WhatsApp"
                    className="w-full justify-center py-6 text-lg"
                  />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  El canal para reservar se publicará desde el panel de contenido.
                </p>
              )
            ) : (
              <div className="space-y-2">
                <h3 className="text-xl font-semibold tracking-tight">Sin disponibilidad</h3>
                <p className="text-sm md:text-base text-muted-foreground">
                  Esta experiencia no cuenta con fechas abiertas por el momento. Mantente atento a nuestras redes para próximas aperturas.
                </p>
              </div>
            )}
          </div>

          {/* Secciones de Contenido: Descripción */}
          <div className="space-y-12 pt-6">
            <section aria-labelledby="descripcion-heading" className="space-y-6">
              <h2 id="descripcion-heading" className="text-3xl font-serif font-bold tracking-tight flex items-center gap-4 text-primary">
                Descripción del recorrido
                <div className="h-[1px] flex-1 bg-border mt-2"></div>
              </h2>
              {experiencia.descripcion ? (
                <div className="prose prose-zinc dark:prose-invert max-w-none text-foreground/80">
                  <RichText text={experiencia.descripcion} />
                </div>
              ) : (
                <p className="text-muted-foreground italic text-sm">Sin descripción publicada.</p>
              )}
            </section>
          </div>

        </div>
      </div>
    </div>
  );
}
