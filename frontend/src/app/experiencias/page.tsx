// @spec-anchor: funcionales/catalogo-experiencias
import type { Metadata } from "next";
import { getExperiencias } from "@/lib/cms/experiencia";
import { PageHero } from "@/components/layout/page-hero";
import { ExperienciasListado } from "@/components/experiencias/experiencias-listado";

export const metadata: Metadata = {
  title: "Experiencias",
  description: "Tours, visitas guiadas y actividades de agroturismo en Hacienda Sophia.",
};

export default async function ExperienciasPage() {
  const experiencias = await getExperiencias();

  return (
    <div className="w-full">
      <PageHero 
        title="Experiencias"
        subtitle="Vive de cerca nuestra pasión por la genética en un entorno único."
      />
      
      <div className="mx-auto w-full container space-y-8 px-4 py-12 sm:px-6 sm:py-16">
        <ExperienciasListado experiencias={experiencias} />
      </div>
    </div>
  );
}
