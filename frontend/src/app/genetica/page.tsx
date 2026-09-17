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

// auditoría 2026-09-17: ver nota en app/page.tsx — sin esto, el catálogo
// queda pre-renderizado vacío desde el build de Docker y no aparece ningún
// ejemplar hasta recargar la página.
export const dynamic = "force-dynamic";

export default async function GeneticaPage() {
  const ejemplares = await getEjemplares();

  return (
    <div className="w-full flex flex-col">
      <PageHero
        title="Genética"
        subtitle="Conoce a nuestros toros, donadoras y futuras promesas."
        backgroundImage="/genetica/hacienda-sophia-la-mejor-genetica-ecuador.JPG"
      />

      <div className="w-full bg-zinc-50 dark:bg-zinc-950 min-h-screen">
        <div className="mx-auto w-full container page-gutter-x py-page-fluid">
          <div className="space-y-4 mb-12">
            <h2 className="text-section-title font-serif font-bold tracking-tight text-primary">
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
