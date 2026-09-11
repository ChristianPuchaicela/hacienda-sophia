// @spec-anchor: funcionales/institucional
import { EmptyState } from "@/components/ui/empty-state";
import type { InstitucionalHito } from "@/lib/cms/types";

export function HitosTimeline({ hitos }: { hitos?: InstitucionalHito[] }) {
  if (!hitos || hitos.length === 0) {
    return (
      <EmptyState
        title="Los hitos de la hacienda se están documentando"
        description="Este contenido se administra desde el CMS."
      />
    );
  }

  const ordenados = [...hitos].sort((a, b) => a.anio - b.anio);

  return (
    <ol className="space-y-6 border-l border-border pl-6">
      {ordenados.map((hito) => (
        <li key={hito.id} className="relative">
          <span className="absolute -left-[1.6rem] top-1 size-3 rounded-full border-2 border-background bg-primary" />
          <p className="text-sm font-semibold text-primary">{hito.anio}</p>
          <p className="font-medium text-foreground">{hito.titulo}</p>
          <p className="mt-1 text-sm text-muted-foreground">{hito.descripcion}</p>
        </li>
      ))}
    </ol>
  );
}
