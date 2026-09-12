// @spec-anchor: funcionales/institucional
// @spec-anchor: diseno/sistema-tipografico
import { EmptyState } from "@/components/ui/empty-state";

export function VisionMision({ vision, mision }: { vision?: string; mision?: string }) {
  if (!vision && !mision) {
    return (
      <EmptyState
        title="Visión y misión pendientes de publicar"
        description="Este contenido se administra desde el CMS."
      />
    );
  }

  return (
    <div className="flex flex-col gap-12 md:gap-24 my-8 md:my-16">
      {/* Sección Visión */}
      <div className="grid md:grid-cols-2 gap-8 md:gap-16 items-start">
        <div className="flex justify-start">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-foreground font-serif">
            Visión
          </h2>
        </div>
        <div className="text-base md:text-lg text-foreground/80 leading-relaxed pt-2 md:pt-4">
          {vision ?? "—"}
        </div>
      </div>

      {/* Sección Misión */}
      <div className="grid md:grid-cols-2 gap-8 md:gap-16 items-start">
        <div className="order-2 md:order-1 text-base md:text-lg text-foreground/80 leading-relaxed pt-2 md:pt-4">
          {mision ?? "—"}
        </div>
        <div className="order-1 md:order-2 flex justify-start md:justify-end">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-foreground font-serif">
            Misión
          </h2>
        </div>
      </div>
    </div>
  );
}
