// @spec-anchor: funcionales/institucional
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";

/**
 * Versión breve de `HistoriaSection` (`/nosotros`) para el apartado
 * "Nuestra historia" de la Home: solo el primer párrafo + enlace a la
 * ficha completa, en vez de repetir todo el texto institucional dos veces.
 */
export function HistoriaPreview({ historia }: { historia?: string | null }) {
  const primerParrafo = historia
    ?.split(/\n{2,}/)
    .map((p) => p.trim())
    .find(Boolean);

  return (
    <div className="space-y-4">
      {primerParrafo ? (
        <p className="text-lg leading-relaxed text-foreground">{primerParrafo}</p>
      ) : (
        <EmptyState
          title="La historia de la hacienda se está redactando"
          description="Este contenido se publicará próximamente desde el CMS."
        />
      )}
      <Link
        href="/nosotros"
        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
      >
        Conoce toda nuestra historia →
      </Link>
    </div>
  );
}
