// @spec-anchor: funcionales/institucional
// @spec-anchor: diseno/sistema-tipografico
import { EmptyState } from "@/components/ui/empty-state";

export function VisionMision({ vision, mision }: { vision?: string; mision?: string }) {
  if (!vision && !mision) {
    return (
      <EmptyState
        title="Visión y misión pendientes de publicar"
        description="Estamos trabajando en esto. Vuelve pronto."
      />
    );
  }

  return (
    <div className="flex flex-col gap-vision-outer my-vision-fluid">
      {/* Sección Visión */}
      <div className="grid md:grid-cols-2 grid-gap-vision items-start">
        <div className="flex justify-center md:justify-start items-center gap-4 sm:gap-6">
          {/* Línea izquierda — solo en mobile/tablet (md:hidden), para el
              patrón "── Visión ──" centrado; en desktop el diseño original
              (asimétrico, en espejo con Misión) sigue igual. */}
          <div className="h-1 w-8 md:hidden bg-primary rounded-full"></div>
          <h2 className="text-vision-heading font-bold tracking-tight font-serif text-primary shrink-0">
            Visión
          </h2>
          <div className="h-1 w-8 md:w-32 lg:w-34 bg-primary rounded-full"></div>
        </div>
        <div className="text-body-fluid text-foreground/80 leading-relaxed pt-2 md:pt-4">
          {vision ?? "—"}
        </div>
      </div>

      {/* Sección Misión */}
      <div className="grid md:grid-cols-2 grid-gap-vision items-start">
        <div className="order-2 md:order-1 text-body-fluid text-foreground/80 leading-relaxed pt-2 md:pt-4">
          {mision ?? "—"}
        </div>
        <div className="order-1 md:order-2 flex justify-center md:justify-end items-center gap-4 sm:gap-6">
          <div className="h-1 w-8 md:w-32 lg:w-34 bg-primary rounded-full"></div>
          <h2 className="text-vision-heading font-bold tracking-tight font-serif text-primary shrink-0">
            Misión
          </h2>
          {/* Línea derecha — mismo criterio que la izquierda de Visión. */}
          <div className="h-1 w-8 md:hidden bg-primary rounded-full"></div>
        </div>
      </div>
    </div>
  );
}
