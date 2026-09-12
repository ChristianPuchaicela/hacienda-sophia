// @spec-anchor: funcionales/institucional
// @spec-anchor: diseno/sistema-tipografico
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { ArrowRight } from "lucide-react";

/**
 * Versión breve de `HistoriaSection` (`/nosotros`) para el apartado
 * "Nuestra historia" de la Home: Rediseñado con enfoque editorial (2 columnas).
 */
export function HistoriaPreview({ historia }: { historia?: string | null }) {
  const primerParrafo = historia
    ?.split(/\n{2,}/)
    .map((p) => p.trim())
    .find(Boolean);

  return (
    <div className="grid lg:grid-cols-[1fr_1.5fr] gap-12 lg:gap-24 items-center">
      <div className="space-y-6">
        <h2 className="text-4xl md:text-5xl lg:text-7xl font-bold tracking-tight font-serif text-foreground leading-tight">
          El Legado <br className="hidden lg:block" />
          Sophia
        </h2>
        <div className="h-1 w-20 bg-primary rounded-full"></div>
      </div>
      
      <div className="space-y-8">
        {primerParrafo ? (
          <p className="text-xl md:text-2xl leading-relaxed text-foreground/80 font-light">
            {primerParrafo}
          </p>
        ) : (
          <EmptyState
            title="La historia de la hacienda se está redactando"
            description="Este contenido se publicará próximamente desde el CMS."
          />
        )}
        <div className="pt-4">
          <Link
            href="/nosotros"
            className="group inline-flex items-center gap-3 text-lg font-medium text-foreground hover:text-primary transition-colors"
          >
            Conoce toda nuestra historia 
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </div>
  );
}
