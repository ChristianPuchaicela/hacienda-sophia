// @spec-anchor: funcionales/galeria
import type { Metadata } from "next";
import { getGaleriaItems } from "@/lib/cms/galeria";
import { PageHero } from "@/components/layout/page-hero";
import { GaleriaExplorer } from "@/components/galeria/galeria-explorer";

export const metadata: Metadata = {
  title: "Galería",
  description:
    "Fotos de Hacienda Sophia filtrables por categoría, año y feria: campeones, hacienda, experiencias y eventos.",
};

export default async function GaleriaPage() {
  const items = await getGaleriaItems();

  return (
    <div className="w-full">
      <PageHero 
        title="Galería"
        subtitle="Un recorrido visual por las instalaciones, eventos y el día a día en la hacienda."
      />
      
      <div className="mx-auto w-full container space-y-12 px-4 py-12 sm:px-6 sm:py-16">
        <GaleriaExplorer items={items} />
      </div>
    </div>
  );
}
