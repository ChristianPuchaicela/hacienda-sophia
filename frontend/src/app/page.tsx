// @spec-anchor: diseno/hero-carousel
// @spec-anchor: funcionales/redes-sociales
// @spec-anchor: funcionales/institucional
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
    <div className="w-full">
      <ElegantCarousel />

      <div className="mx-auto w-full max-w-6xl space-y-16 px-4 py-16 sm:px-6 sm:py-24">
        <section aria-labelledby="historia-heading" className="max-w-2xl space-y-4">
          <h2 id="historia-heading" className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight">
            Nuestra historia
          </h2>
          <HistoriaPreview historia={institucional?.historia} />
        </section>

        <section aria-labelledby="ubicacion-heading" className="max-w-2xl space-y-4">
          <h2 id="ubicacion-heading" className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight">
            Ubicación
          </h2>
          <UbicacionMapa ubicacion={institucional?.ubicacion} />
        </section>

        {testimonios.length > 0 && (
          <section aria-labelledby="testimonios-heading" className="space-y-6 pt-8">
            <h2 id="testimonios-heading" className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-center">
              Lo que dicen de nosotros
            </h2>
            <TestimoniosGrid testimonios={testimonios} />
          </section>
        )}

        <section aria-labelledby="instagram-heading" className="space-y-4 pt-8">
          <h2 id="instagram-heading" className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight">
            Síguenos en Instagram
          </h2>
          {/* Sin `max-w-2xl` (a diferencia de las secciones de arriba): la
              vitrina de dos columnas de InstagramFeed necesita el ancho
              completo del contenedor (max-w-6xl) para que imagen y texto
              queden bien distribuidos — con el ancho angosto de texto se
              apretaba todo en una franja y sobraba espacio en blanco. */}
          <InstagramFeed profileUrl={institucional?.redes_sociales?.instagram} />
        </section>
      </div>
    </div>
  );
}
