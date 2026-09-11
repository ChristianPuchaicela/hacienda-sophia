// @spec-anchor: funcionales/catalogo-genetica
import type { Metadata } from "next";
import { getEjemplares } from "@/lib/cms/ejemplar";
import { GeneticaExplorer } from "@/components/genetica/genetica-explorer";

export const metadata: Metadata = {
  title: "Genética",
  description: "Catálogo de venta de genética Brahman: toros, novillas, semen y embriones.",
};

export default async function GeneticaPage() {
  const ejemplares = await getEjemplares();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-12 sm:px-6 sm:py-16">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Genética</h1>
        <p className="text-muted-foreground">
          Toros, novillas, semen y embriones de genética Brahman.
        </p>
      </header>

      <GeneticaExplorer ejemplares={ejemplares} />
    </div>
  );
}
