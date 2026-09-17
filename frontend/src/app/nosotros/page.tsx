// @spec-anchor: funcionales/institucional
// @spec-anchor: diseno/sistema-tipografico
// @spec-anchor: diseno/sistema-de-color-y-espaciado
import type { Metadata } from "next";
import { getInstitucional } from "@/lib/cms/institucional";
import { HistoriaSection } from "@/components/institucional/historia-section";
import { VisionMision } from "@/components/institucional/vision-mision";
import { ValoresGrid } from "@/components/institucional/valores-grid";
import { HitosTimeline } from "@/components/institucional/hitos-timeline";
import { UbicacionMapa } from "@/components/institucional/ubicacion-mapa";
import { CertificacionesGrid } from "@/components/institucional/certificaciones-grid";
import { getCertificaciones } from "@/lib/cms/certificacion";
import { PageHero } from "@/components/layout/page-hero";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Nosotros",
  description:
    "Conoce la historia, visión, misión, valores y trayectoria de Hacienda Sophia.",
  alternates: { canonical: "/nosotros" },
};

// auditoría 2026-09-17: ver nota en app/page.tsx — sin esto, esta página
// queda pre-renderizada con datos vacíos desde el build de Docker (Strapi
// no está disponible en esa etapa aislada), causando que Valores/Hitos/etc.
// aparezcan vacíos o con la imagen de respaldo hasta recargar.
export const dynamic = "force-dynamic";

export default async function NosotrosPage() {
  const institucional = await getInstitucional();
  const certificaciones = await getCertificaciones();

  return (
    <div className="w-full flex flex-col">
      <PageHero
        title="Nosotros"
        subtitle="La historia, la visión y los valores detrás de Hacienda Sophia."
        backgroundImage="/nosotros/hacienda-sophia-nuestra-historia-ecuador.jpeg"
      />

      <div className="flex flex-col section-rhythm">

        {/* 1. Nuestra historia */}
        <section aria-labelledby="historia-heading" className="mx-auto w-full max-w-7xl page-gutter-x">
          <div className="flex items-center justify-center gap-4 sm:gap-6 text-center max-w-4xl mx-auto mb-12">
            <div className="h-1 w-12 sm:w-20 bg-primary rounded-full"></div>
            <h2 id="historia-heading" className="text-section-title-lg font-serif font-bold tracking-tight text-primary">
              Nuestra historia
            </h2>
            <div className="h-1 w-12 sm:w-20 bg-primary rounded-full"></div>
          </div>

          <div className="grid lg:grid-cols-2 grid-gap-2col items-center mt-12">
            {/* Textos - Izquierda */}
            <div className="prose prose-zinc dark:prose-invert prose-lg text-muted-foreground leading-relaxed">
              <HistoriaSection historia={institucional?.historia} />
            </div>

            {/* Imagen - Derecha */}
            <div className="flex justify-center lg:justify-end">
              <div className="relative aspect-square sm:aspect-[4/3] lg:aspect-square w-full max-w-md overflow-hidden rounded-[2rem] shadow-2xl border border-border">
                <Image
                  src="/nosotros/hacienda-sophia-nuestra-historia-ecuador.jpeg"
                  alt="Nuestra historia"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-1000 hover:scale-105"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Visión y Misión (Ya tiene su propio diseño interno) */}
        <section aria-labelledby="vision-mision-heading" className="mx-auto w-full container page-gutter-x">
          <VisionMision vision={institucional?.vision} mision={institucional?.mision} />
        </section>

        {/* 3. Valores corporativos (Fondo Claro) */}
        <section aria-labelledby="valores-heading" className="w-full bg-zinc-50/50 py-block-fluid page-gutter-x relative overflow-hidden border-y border-border/50">
          <div className="mx-auto max-w-7xl space-y-16 relative z-10">
            <div className="flex flex-col items-center text-center space-y-6 max-w-4xl mx-auto">
              <div className="flex items-center justify-center gap-4 sm:gap-6 w-full">
                <div className="h-1 w-12 sm:w-20 bg-primary rounded-full"></div>
                <h2 id="valores-heading" className="text-section-title-lg font-serif font-bold tracking-tight text-primary">
                  Valores corporativos
                </h2>
                <div className="h-1 w-12 sm:w-20 bg-primary rounded-full"></div>
              </div>
              <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl">
                Los principios inquebrantables que guían cada uno de nuestros pasos en Hacienda Sophia.
              </p>
            </div>

            <ValoresGrid valores={institucional?.valores} />
          </div>
        </section>

        {/* 4. Trayectoria */}
        <section aria-labelledby="hitos-heading" className="mx-auto w-full max-w-5xl page-gutter-x space-y-12">
          <div className="text-center space-y-4 mb-16">
            <h2 id="hitos-heading" className="text-section-title font-serif font-bold tracking-tight text-primary">
              Trayectoria
            </h2>
            <div className="h-1 w-20 bg-primary mx-auto rounded-full"></div>
          </div>
          <HitosTimeline hitos={institucional?.hitos} />
        </section>

        {/* 5. Ubicación */}
        <section aria-labelledby="ubicacion-heading" className="mx-auto w-full container page-gutter-x">
          <div className="grid lg:grid-cols-2 grid-gap-2col items-center">

            {/* Columna Izquierda: Mapa */}
            <div className="relative h-feature-media-tight w-full rounded-3xl overflow-hidden shadow-2xl border border-border/50 group order-2 lg:order-1">
              <div className="w-full h-full [&>div]:h-full [&>div>p]:hidden [&_.aspect-video]:aspect-auto [&_.aspect-video]:h-full [&_.rounded-lg]:rounded-none [&_.border]:border-none [&_iframe]:h-full [&_iframe]:min-h-full">
                <UbicacionMapa ubicacion={institucional?.ubicacion} />
              </div>
            </div>

            {/* Columna Derecha: Textos */}
            <div className="space-y-8 lg:pl-8 order-1 lg:order-2">
              <div className="space-y-6">
                <h2 id="ubicacion-heading" className="text-section-title-lg font-serif font-bold tracking-tight text-primary leading-tight">
                  Nuestra ubicación
                </h2>
                <div className="h-1 w-20 bg-primary rounded-full"></div>
              </div>

              <p className="text-lead-fluid leading-relaxed text-foreground/80 font-light">
                {institucional?.ubicacion?.direccion || "Descubre dónde nace la mejor genética y dónde vivirás experiencias inolvidables."}
              </p>
            </div>

          </div>
        </section>

        {/* 6. Certificaciones */}
        {certificaciones.length > 0 && (
          <section aria-labelledby="certificaciones-heading" className="w-full bg-zinc-50/50 border-t border-border/50 py-24 page-gutter-x">
            <div className="mx-auto max-w-7xl space-y-12 text-center">
              <div className="space-y-4">
                <h2 id="certificaciones-heading" className="text-section-title font-serif font-bold tracking-tight text-primary">
                  Certificaciones y Sellos
                </h2>
                <div className="h-1 w-20 bg-primary mx-auto rounded-full"></div>
              </div>
              <CertificacionesGrid certificaciones={certificaciones} />
            </div>
          </section>
        )}

      </div>
    </div>
  );
}
