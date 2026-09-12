// @spec-anchor: funcionales/catalogo-genetica
import type { Metadata } from "next";
import { getEjemplares } from "@/lib/cms/ejemplar";
import { GeneticaExplorer } from "@/components/genetica/genetica-explorer";
import { PageHero } from "@/components/layout/page-hero";

export const metadata: Metadata = {
  title: "Genética",
  description: "Catálogo de venta de genética Brahman: toros, novillas, semen y embriones.",
};

export default async function GeneticaPage() {
  const ejemplares = await getEjemplares();

  return (
    <div className="w-full">
      <PageHero 
        title="Genética"
        subtitle="Conoce a nuestros toros, donadoras y futuras promesas."
      />
      
      <div className="mx-auto w-full container space-y-8 px-4 py-12 sm:px-6 sm:py-16">
        <GeneticaExplorer ejemplares={ejemplares} />
      </div>
    </div>
  );
}
