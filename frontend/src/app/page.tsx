// @spec-anchor: diseno/hero-carousel
// @spec-anchor: funcionales/redes-sociales
import { getInstitucional } from "@/lib/cms/institucional";
import { InstagramFeed } from "@/components/social/instagram-feed";
import { ElegantCarousel } from "@/components/home/elegant-carousel";

export default async function Home() {
  const institucional = await getInstitucional();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-16 px-4 py-8 sm:px-6 sm:py-12">
      <ElegantCarousel />

      <section aria-labelledby="instagram-heading" className="max-w-2xl space-y-4">
        <h2 id="instagram-heading" className="text-2xl font-semibold tracking-tight">
          Síguenos en Instagram
        </h2>
        <InstagramFeed profileUrl={institucional?.redes_sociales?.instagram} />
      </section>
    </div>
  );
}
