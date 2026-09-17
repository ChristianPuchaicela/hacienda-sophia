// @spec-anchor: diseno/hero-carousel
// @spec-anchor: funcionales/redes-sociales
// @spec-anchor: funcionales/institucional
// @spec-anchor: diseno/sistema-tipografico
// @spec-anchor: funcionales/seo-tecnico
import type { Metadata } from "next";
import { getInstitucional } from "@/lib/cms/institucional";
import { ElegantCarousel } from "@/components/home/elegant-carousel";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { HistoriaPreview } from "@/components/home/historia-preview";
import { TestimoniosGrid } from "@/components/home/testimonios-grid";
import { getTestimonios } from "@/lib/cms/testimonio";
import { UbicacionMapa } from "@/components/institucional/ubicacion-mapa";
import { LogrosDestacados } from "@/components/home/logros-destacados";

// auditoría 2026-09-16: antes sin `metadata` propio acá — heredaba solo el
// `default`/`title` del layout raíz, sin `description` ni `canonical`
// específicos de la home.
export const metadata: Metadata = {
  description:
    "Hacienda Sophia es una empresa especializada en el mejoramiento genético de ganado Brahman Rojo y Gris, reconocida a nivel nacional por sus programas de biotecnologías reproductivas y transferencia de embriones.",
  alternates: { canonical: "/" },
};

// auditoría 2026-09-17: sin esto, Next pre-renderiza esta página en el
// `docker build` del Frontend (etapa aislada, sin red hacia el contenedor
// de Strapi) y esa versión con datos vacíos queda como la que ve el primer
// visitante hasta que una request dispare la revalidación ISR en segundo
// plano — de ahí el "toca recargar para que aparezca lo del CMS". Forzar
// render dinámico hace que cada request llame a Strapi en vivo (la
// respuesta sigue cacheada 60s por `strapiFetch`, ver CMS_REVALIDATE_SECONDS).
export const dynamic = "force-dynamic";

export default async function Home() {
  const institucional = await getInstitucional();
  const testimonios = await getTestimonios();

  return (
    <div className="w-full flex flex-col">
      {/* 1. Hero / Header Carousel */}
      <ElegantCarousel />

      <div className="flex flex-col gap-24 md:gap-32 pb-24 md:pb-32 pt-16 md:pt-24">

        {/* 2. Nuestra Historia (Editorial Layout) */}
        <section aria-labelledby="historia-heading" className="mx-auto w-full container px-4 sm:px-6">
          <HistoriaPreview historia={institucional?.historia} />
        </section>

        {/* Premios y Exposiciones (Carousel 3D) */}
        <LogrosDestacados />

        {/* 3. Testimonios (Mampostería/Grid Oscuro Premium) */}
        {testimonios.length > 0 && (
          <section aria-labelledby="testimonios-heading" className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 space-y-12">
            <div className="flex items-center justify-center gap-4 sm:gap-6 text-center max-w-4xl mx-auto mb-8">
              <div className="h-1 w-12 sm:w-20 bg-primary rounded-full"></div>
              <h2 id="testimonios-heading" className="text-4xl md:text-5xl font-serif font-bold tracking-tight text-primary">
                Voces de nuestros visitantes
              </h2>
              <div className="h-1 w-12 sm:w-20 bg-primary rounded-full"></div>
            </div>
            <TestimoniosGrid testimonios={testimonios} />
          </section>
        )}

        {/* 4. Ubicación (Diseño Editorial 2 Columnas) */}
        <section aria-labelledby="ubicacion-heading" className="mx-auto w-full container px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

            {/* Columna Izquierda: Textos */}
            <div className="space-y-8 lg:pr-8 order-2 lg:order-1">
              <div className="space-y-6">
                <h2 id="ubicacion-heading" className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold tracking-tight text-primary leading-tight">
                  Encuéntranos
                </h2>
                <div className="h-1 w-20 bg-primary rounded-full"></div>
              </div>

              <p className="text-xl md:text-2xl leading-relaxed text-foreground/80 font-light">
                {institucional?.ubicacion?.direccion || "Descubre dónde nace la mejor genética y dónde vivirás experiencias inolvidables."}
              </p>

              <div className="pt-4">
                <Link
                  href="/contacto"
                  className="group inline-flex items-center gap-3 text-lg font-medium text-foreground hover:text-primary transition-colors"
                >
                  Planifica tu visita
                  <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            {/* Columna Derecha: Mapa */}
            <div className="relative h-[300px] sm:h-[400px] lg:h-[500px] w-full rounded-3xl overflow-hidden shadow-2xl border border-border/50 group order-1 lg:order-2">
              <div className="w-full h-full [&>div]:h-full [&>div>p]:hidden [&_.aspect-video]:aspect-auto [&_.aspect-video]:h-full [&_.rounded-lg]:rounded-none [&_.border]:border-none [&_iframe]:h-full [&_iframe]:min-h-full">
                <UbicacionMapa ubicacion={institucional?.ubicacion} />
              </div>
            </div>

          </div>
        </section>

        {/* 5. Presentación en Video */}
        <section aria-labelledby="video-heading" className="mx-auto w-full container px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

            {/* Columna Izquierda: Textos */}
            <div className="space-y-8 lg:pr-8 order-2 lg:order-1">
              <div className="space-y-6">
                <h2 id="video-heading" className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold tracking-tight text-primary leading-tight">
                  La majestuosidad del Brahman Rojo
                </h2>
                <div className="h-1 w-20 bg-primary rounded-full"></div>
              </div>

              <p className="text-xl md:text-2xl leading-relaxed text-foreground/80 font-light">
                Genética, pasión y excelencia en el corazón de Ecuador. Descubre por qué nuestros ejemplares Brahman son referentes a nivel nacional.
              </p>
            </div>

            {/* Columna Derecha: Video */}
            <div className="relative h-[300px] sm:h-[400px] lg:h-[500px] w-full rounded-3xl overflow-hidden group order-1 lg:order-2">
              <video
                src="/home/hacienda-sophia-brahman-rojo-ecuador.mp4"
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-contain scale-100 group-hover:scale-[1.02] transition-transform duration-700 ease-out"
              />
            </div>

          </div>
        </section>

      </div>
    </div>
  );
}
