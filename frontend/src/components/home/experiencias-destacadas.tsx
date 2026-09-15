// @spec-anchor: diseno/carousel-3d-experiencias
// @spec-anchor: funcionales/catalogo-experiencias
import { Carousel3D, type Carousel3DItem } from "../ui/carousel-3d";
import { descripcionExtracto, getExperienciasDestacadas } from "@/lib/cms/experiencia";

export async function ExperienciasDestacadas() {
  const destacadas = await getExperienciasDestacadas();

  // Sin experiencias marcadas "destacada" (con foto) en el CMS todavía —
  // no hay nada real que mostrar. Se omite la sección entera en vez de
  // caer de vuelta a contenido inventado (ver notas de
  // diseno/carousel-3d-experiencias).
  if (destacadas.length === 0) return null;

  const items: Carousel3DItem[] = destacadas.map((experiencia) => ({
    id: experiencia.documentId,
    title: experiencia.nombre,
    description: descripcionExtracto(experiencia.descripcion),
    image: experiencia.imagenes[0].url,
    href: `/experiencias/${experiencia.slug}`,
    actionText: "Ver experiencia",
  }));

  return (
    <section aria-labelledby="experiencias-destacadas-heading" className="w-full bg-muted/20 py-16 sm:py-24 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex flex-col items-center text-center space-y-4 mb-12">
          <div className="flex items-center gap-4">
            <div className="h-px w-8 sm:w-16 bg-primary/30" />
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-primary">
              Momentos Inolvidables
            </span>
            <div className="h-px w-8 sm:w-16 bg-primary/30" />
          </div>

          <h2 id="experiencias-destacadas-heading" className="text-4xl md:text-5xl font-serif font-bold tracking-tight text-foreground max-w-2xl">
            Experiencias Destacadas
          </h2>
          <p className="text-lg text-muted-foreground max-w-xl">
            Sumérgete en la vida de campo con recorridos diseñados para mostrarte la esencia de Hacienda Sophia.
          </p>
        </div>

        <Carousel3D items={items} />
      </div>
    </section>
  );
}
