// @spec-anchor: funcionales/catalogo-experiencias
// @spec-anchor: analytics/ga4-eventos
// @spec-anchor: funcionales/seo-tecnico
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
import { EmptyState } from "@/components/ui/empty-state";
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
    <div className="mx-auto w-full max-w-4xl space-y-8 px-4 py-12 sm:px-6 sm:py-16">
      <ViewExperienceTracker
        itemId={experiencia.documentId}
        itemName={experiencia.nombre}
        itemCategory="experiencia"
      />
      <JsonLd data={buildExperienciaProductJsonLd(experiencia)} />
      <header className="space-y-3">
        <DisponibilidadBadge experiencia={experiencia} />
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{experiencia.nombre}</h1>
        <p className="text-muted-foreground">
          {duracion ? `${duracion} · ` : ""}
          {new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" }).format(
            experiencia.precio,
          )}{" "}
          · hasta {experiencia.capacidad_maxima}{" "}
          {experiencia.capacidad_maxima === 1 ? "persona" : "personas"}
        </p>
      </header>

      {imagenPrincipal ? (
        <div className="space-y-2">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-border">
            <Image
              src={imagenPrincipal.url}
              alt={imagenPrincipal.alternativeText || experiencia.nombre}
              fill
              sizes="(min-width: 1024px) 768px, 100vw"
              className="object-cover"
              priority
            />
          </div>
          {otrasImagenes.length > 0 ? (
            <div className="grid grid-cols-4 gap-2">
              {otrasImagenes.map((imagen) => (
                <div
                  key={imagen.id}
                  className="relative aspect-square overflow-hidden rounded-md border border-border"
                >
                  <Image
                    src={imagen.url}
                    alt={imagen.alternativeText || experiencia.nombre}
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
        {disponible ? (
          whatsapp ? (
            <WhatsAppButton
              numero={whatsapp.numero}
              mensaje={`Hola, quiero reservar: ${experiencia.nombre}`}
              label="Reservar por WhatsApp"
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              El canal para reservar se publicará desde el panel de contenido.
            </p>
          )
        ) : (
          <p className="text-sm text-muted-foreground">
            Sin disponibilidad por el momento — esta ficha es solo informativa.
          </p>
        )}
      </div>

      <section aria-labelledby="descripcion-heading" className="space-y-3">
        <h2 id="descripcion-heading" className="text-xl font-semibold tracking-tight">
          Descripción
        </h2>
        {experiencia.descripcion ? (
          <RichText text={experiencia.descripcion} />
        ) : (
          <EmptyState title="Sin descripción publicada" />
        )}
      </section>
    </div>
  );
}
