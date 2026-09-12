// @spec-anchor: funcionales/catalogo-experiencias
import type { Metadata } from "next";
import { getExperiencias } from "@/lib/cms/experiencia";
import { ExperienciasListado } from "@/components/experiencias/experiencias-listado";

export const metadata: Metadata = {
  title: "Experiencias",
  description: "Tours, visitas guiadas y actividades de agroturismo en Hacienda Sophia.",
};

export default async function ExperienciasPage() {
  const experiencias = await getExperiencias();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-12 sm:px-6 sm:py-16">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Experiencias</h1>
        <p className="text-muted-foreground">
          Tours, visitas guiadas y actividades de agroturismo en la hacienda.
        </p>
      </header>

      <ExperienciasListado experiencias={experiencias} />
    </div>
  );
}
