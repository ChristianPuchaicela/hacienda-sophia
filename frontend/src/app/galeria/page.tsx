// @spec-anchor: funcionales/galeria
import type { Metadata } from "next";
import { getGaleriaItems } from "@/lib/cms/galeria";
import { GaleriaExplorer } from "@/components/galeria/galeria-explorer";

export const metadata: Metadata = {
  title: "Galería",
  description:
    "Fotos de Hacienda Sophia filtrables por categoría, año y feria: campeones, hacienda, experiencias y eventos.",
};

export default async function GaleriaPage() {
  const items = await getGaleriaItems();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-12 sm:px-6 sm:py-16">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Galería</h1>
        <p className="text-muted-foreground">
          Campeones, hacienda, experiencias y eventos — filtra por categoría, año o feria.
        </p>
      </header>

      <GaleriaExplorer items={items} />
    </div>
  );
}
