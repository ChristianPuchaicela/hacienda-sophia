// @spec-anchor: funcionales/institucional
// @spec-anchor: diseno/sistema-tipografico
import Image from "next/image";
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
    <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
      
      {/* Columna Izquierda: Textos */}
      <div className="space-y-10 lg:pr-8 order-2 lg:order-1">
        <div className="space-y-6">
          <h2 className="text-4xl md:text-5xl lg:text-7xl font-bold tracking-tight font-serif leading-tight text-primary">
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

      {/* Columna Derecha: Imagen Destacada (Recorte Brahman) */}
      <div className="relative h-[300px] sm:h-[400px] lg:h-[500px] w-full group order-1 lg:order-2">
        <Image
          src="/home/vaca-flotante-nueva.png"
          alt="Majestuosidad de nuestra genética Brahman"
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-contain object-bottom drop-shadow-[0_20px_30px_rgba(0,0,0,0.4)] z-10 scale-100 group-hover:scale-[1.02] transition-transform duration-700 ease-out"
          priority
        />
      </div>

    </div>
  );
}
