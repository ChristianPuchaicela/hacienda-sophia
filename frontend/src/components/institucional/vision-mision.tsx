// @spec-anchor: funcionales/institucional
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
    <div className="grid gap-6 sm:grid-cols-2">
      <div className="rounded-lg border border-border p-5">
        <h3 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          Visión
        </h3>
        <p className="mt-2 text-foreground">{vision ?? "—"}</p>
      </div>
      <div className="rounded-lg border border-border p-5">
        <h3 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          Misión
        </h3>
        <p className="mt-2 text-foreground">{mision ?? "—"}</p>
      </div>
    </div>
  );
}
