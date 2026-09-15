// @spec-anchor: diseno/carousel-3d-experiencias
import { Carousel3D, type Carousel3DItem } from "../ui/carousel-3d";
import { getGaleriaDestacados } from "@/lib/cms/galeria";

export async function LogrosDestacados() {
  const destacados = await getGaleriaDestacados();

  // Sin ningún GaleriaItem marcado "destacado" (con título y foto) en el
  // CMS todavía — no hay nada real que mostrar. Se omite la sección
  // entera en vez de caer de vuelta a contenido inventado (ver notas de
  // diseno/carousel-3d-experiencias).
  if (destacados.length === 0) return null;

  const items: Carousel3DItem[] = destacados.map((item) => ({
    id: item.documentId,
    title: item.titulo!,
    description: item.descripcion ?? item.feria ?? "",
    image: item.archivo!.url,
    href: "/galeria",
    actionText: "Ver galería",
  }));

  return (
    <section aria-labelledby="logros-destacados-heading" className="w-full bg-muted/20 py-16 sm:py-24 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex flex-col items-center text-center space-y-4 mb-12">
          <div className="flex items-center gap-4">
            <div className="h-px w-8 sm:w-16 bg-primary/30" />
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-primary">
              Trayectoria
            </span>
            <div className="h-px w-8 sm:w-16 bg-primary/30" />
          </div>

          <h2 id="logros-destacados-heading" className="text-4xl md:text-5xl font-serif font-bold tracking-tight text-foreground max-w-2xl">
            Premios y Exposiciones
          </h2>
          <p className="text-lg text-muted-foreground max-w-xl">
            Reconocimientos que respaldan nuestro programa genético.
          </p>
        </div>

        <Carousel3D items={items} />
      </div>
    </section>
  );
}
