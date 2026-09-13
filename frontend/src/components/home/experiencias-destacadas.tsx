// @spec-anchor: diseno/carousel-3d-experiencias
import { Carousel3D, type Carousel3DItem } from "../ui/carousel-3d";

const MOCK_EXPERIENCIAS: Carousel3DItem[] = [
  {
    id: "exp-1",
    title: "Ordeño Amanecer",
    description: "Una experiencia inmersiva desde primera hora. Participa en el proceso de ordeño tradicional y disfruta de un desayuno campesino con productos frescos.",
    image: "/home/hero-1.jpg", // Utilizando imágenes existentes
    href: "/experiencias",
    actionText: "Ver experiencia",
  },
  {
    id: "exp-2",
    title: "Tour Genético Brahman",
    description: "Conoce de cerca a nuestros campeones nacionales. Un recorrido técnico y visual por la excelencia de nuestra genética Brahman Rojo.",
    image: "/home/hero-2.jpg",
    href: "/genetica",
    actionText: "Conocer genética",
  },
  {
    id: "exp-3",
    title: "Cabalgata al Atardecer",
    description: "Recorre los pastizales y paisajes de la hacienda montando nuestros mejores caballos mientras cae el sol en el trópico.",
    image: "/home/hero-3.jpg",
    href: "/experiencias",
    actionText: "Descubrir más",
  },
  {
    id: "exp-4",
    title: "Asado Ganadero",
    description: "Disfruta de la mejor carne de nuestras reses preparadas al estilo tradicional por expertos parrilleros, acompañado de música en vivo.",
    image: "/home/hero-1.jpg",
    href: "/experiencias",
    actionText: "Reservar",
  },
];

export function ExperienciasDestacadas() {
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

        <Carousel3D items={MOCK_EXPERIENCIAS} />
      </div>
    </section>
  );
}
