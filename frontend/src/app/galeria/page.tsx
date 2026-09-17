// @spec-anchor: funcionales/galeria
import type { Metadata } from "next";
import { getEjemplaresGaleria } from "@/lib/cms/ejemplar";
import { PageHero } from "@/components/layout/page-hero";
import { EmptyState } from "@/components/ui/empty-state";
import { EjemplarGaleriaCard } from "@/components/galeria/ejemplar-galeria-card";

export const metadata: Metadata = {
  title: "Galería",
  description: "Ejemplares de Hacienda Sophia — genética que tenemos y que no está en venta.",
  alternates: { canonical: "/galeria" },
};

// auditoría 2026-09-17: ver nota en app/page.tsx (ISR + build aislado de Docker).
export const dynamic = "force-dynamic";

export default async function GaleriaPage() {
  const ejemplares = await getEjemplaresGaleria();

  return (
    <div className="w-full flex flex-col">
      <PageHero
        title="Galería"
        subtitle="Los ejemplares que tenemos en la hacienda — genética que no está en venta."
        backgroundImage="/galeria/hacienda-sophia-nuestras-medallas-ecuador.jpg"
      />

      <div className="w-full bg-zinc-50 dark:bg-zinc-950 min-h-screen">
        <div className="mx-auto w-full container page-gutter-x py-galeria-fluid">
          {ejemplares.length === 0 ? (
            <EmptyState
              title="Todavía no hay ejemplares publicados en la galería"
              description="Estamos trabajando en esto. Vuelve pronto."
            />
          ) : (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {ejemplares.map((ejemplar) => (
                <li key={ejemplar.id}>
                  <EjemplarGaleriaCard ejemplar={ejemplar} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
