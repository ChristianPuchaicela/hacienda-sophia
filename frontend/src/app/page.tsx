// @spec-anchor: diseno/hero-carousel
// @spec-anchor: funcionales/redes-sociales
// @spec-anchor: funcionales/institucional
// @spec-anchor: diseno/sistema-tipografico
import { getInstitucional } from "@/lib/cms/institucional";
import { InstagramFeed } from "@/components/social/instagram-feed";
import { ElegantCarousel } from "@/components/home/elegant-carousel";
import { HistoriaPreview } from "@/components/home/historia-preview";
import { TestimoniosGrid } from "@/components/home/testimonios-grid";
import { getTestimonios } from "@/lib/cms/testimonio";
import { UbicacionMapa } from "@/components/institucional/ubicacion-mapa";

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

        {/* 3. Testimonios (Mampostería/Grid Oscuro Premium) */}
        {testimonios.length > 0 && (
          <section aria-labelledby="testimonios-heading" className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 space-y-12">
            <div className="text-center space-y-4">
              <h2 id="testimonios-heading" className="text-4xl md:text-5xl font-serif font-bold tracking-tight text-primary">
                Voces de nuestros visitantes
              </h2>
              <div className="h-1 w-16 bg-primary mx-auto rounded-full"></div>
            </div>
            <TestimoniosGrid testimonios={testimonios} />
          </section>
        )}

        {/* 4. Ubicación (Inmersivo) */}
        <section aria-labelledby="ubicacion-heading" className="mx-auto w-full container px-4 sm:px-6 space-y-12">
          <div className="flex flex-col items-center text-center space-y-4">
            <h2 id="ubicacion-heading" className="text-4xl md:text-5xl font-serif font-bold tracking-tight text-primary">
              Encuéntranos
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Descubre dónde nace la mejor genética y dónde vivirás experiencias inolvidables.
            </p>
          </div>
          <div className="w-full max-w-5xl mx-auto rounded-3xl overflow-hidden shadow-2xl border border-border/50">
            <UbicacionMapa ubicacion={institucional?.ubicacion} />
          </div>
        </section>

        {/* 5. Instagram Feed (Galería Artística) */}
        <section aria-labelledby="instagram-heading" className="mx-auto w-full max-w-7xl px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <h2 id="instagram-heading" className="text-3xl md:text-5xl font-serif font-bold tracking-tight text-primary">
                Síguenos en Instagram
              </h2>
              <p className="text-muted-foreground text-lg">El día a día en Hacienda Sophia.</p>
            </div>
          </div>
          <div className="bg-zinc-50/50 dark:bg-zinc-900/20 rounded-3xl p-6 sm:p-10 border border-border/50">
            <InstagramFeed profileUrl={institucional?.redes_sociales?.instagram} />
          </div>
        </section>

      </div>
    </div>
  );
}
