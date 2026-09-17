// @spec-anchor: funcionales/galeria
import type { Metadata } from "next";
import { getGaleriaItems } from "@/lib/cms/galeria";
import { PageHero } from "@/components/layout/page-hero";
import { GaleriaExplorer } from "@/components/galeria/galeria-explorer";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Galería",
  description:
    "Fotos de Hacienda Sophia filtrables por categoría, año y feria: campeones, hacienda, experiencias y eventos.",
  alternates: { canonical: "/galeria" },
};

// auditoría 2026-09-17: ver nota en app/page.tsx.
export const dynamic = "force-dynamic";

export default async function GaleriaPage() {
  const items = await getGaleriaItems();

  return (
    <div className="w-full">
      <PageHero 
        title="Galería"
        subtitle="Un recorrido visual por las instalaciones, eventos y el día a día en la hacienda."
        backgroundImage="/galeria/hacienda-sophia-nuestras-medallas-ecuador.jpg"
      />
      
      <div className="mx-auto w-full container space-y-12 page-gutter-x py-galeria-fluid">
        <div className="w-full mb-2">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 px-4 py-2 rounded-full transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al inicio
          </Link>
        </div>
        
        <GaleriaExplorer items={items} />
      </div>
    </div>
  );
}
