// @spec-anchor: funcionales/catalogo-experiencias
import type { Metadata } from "next";
import { getExperiencias } from "@/lib/cms/experiencia";
import { PageHero } from "@/components/layout/page-hero";
import { ExperienciasListado } from "@/components/experiencias/experiencias-listado";

export const metadata: Metadata = {
  title: "Experiencias",
  description: "Tours, visitas guiadas y actividades de agroturismo en Hacienda Sophia.",
  alternates: { canonical: "/experiencias" },
};

export default async function ExperienciasPage() {
  const experiencias = await getExperiencias();

  return (
    <div className="w-full flex flex-col">
      <PageHero 
        title="Experiencias"
        subtitle="Vive de cerca nuestra pasión por la genética en un entorno único."
        backgroundImage="/experiencias/hacienda-sophia-desfile-expo-orellana-ecuador.jpg"
      />
      
      <div className="w-full bg-zinc-50 dark:bg-zinc-950 min-h-screen">
        <div className="mx-auto w-full container px-4 py-16 sm:px-6 md:py-24">
          <div className="space-y-4 mb-12">
            <h2 className="text-4xl md:text-5xl font-serif font-bold tracking-tight text-primary">
              Nuestros Tours
            </h2>
            <div className="h-1 w-20 bg-primary rounded-full"></div>
          </div>
          <ExperienciasListado experiencias={experiencias} />
        </div>
      </div>
    </div>
  );
}
