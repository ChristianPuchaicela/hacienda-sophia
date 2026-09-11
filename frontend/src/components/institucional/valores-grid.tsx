// @spec-anchor: funcionales/institucional
import { EmptyState } from "@/components/ui/empty-state";
import type { InstitucionalValor } from "@/lib/cms/types";

export function ValoresGrid({ valores }: { valores?: InstitucionalValor[] }) {
  if (!valores || valores.length === 0) {
    return (
      <EmptyState
        title="Valores corporativos pendientes de publicar"
        description="Este contenido se administra desde el CMS."
      />
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {valores.map((valor) => (
        <li key={valor.id} className="rounded-lg border border-border p-5">
          <p className="font-medium text-foreground">{valor.titulo}</p>
          <p className="mt-1 text-sm text-muted-foreground">{valor.descripcion}</p>
        </li>
      ))}
    </ul>
  );
}
