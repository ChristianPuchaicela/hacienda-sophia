// @spec-anchor: funcionales/catalogo-genetica
import type { Metadata } from "next";
import { getEjemplares } from "@/lib/cms/ejemplar";
import { GeneticaExplorer } from "@/components/genetica/genetica-explorer";
import { PageHero } from "@/components/layout/page-hero";

export const metadata: Metadata = {
  title: "Genética",
  description: "Catálogo de venta de genética Brahman: toros, novillas, semen y embriones.",
  alternates: { canonical: "/genetica" },
};

export default async function GeneticaPage() {
  const ejemplares = await getEjemplares();

  return (
    <div className="w-full flex flex-col">
      <PageHero
        title="Genética"
        subtitle="Conoce a nuestros toros, donadoras y futuras promesas."
        backgroundImage="/hero/hacienda-sophia-genetica-ecuador.png"
      />

      <div className="w-full bg-zinc-50 dark:bg-zinc-950 min-h-screen">
        <div className="mx-auto w-full container px-4 py-16 sm:px-6 md:py-24">
          <div className="space-y-4 mb-12">
            <h2 className="text-4xl md:text-5xl font-serif font-bold tracking-tight text-primary">
              Catálogo de Ejemplares
            </h2>
            <div className="h-1 w-20 bg-primary rounded-full"></div>
          </div>
          <GeneticaExplorer ejemplares={ejemplares} />
        </div>
      </div>
    </div>
  );
}
