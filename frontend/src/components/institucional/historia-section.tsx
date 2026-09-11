// @spec-anchor: funcionales/institucional
import { EmptyState } from "@/components/ui/empty-state";

/** Renderiza el campo `historia` (rich text de Strapi, modelado hoy como
 * texto plano) como párrafos, separando por línea en blanco. */
export function HistoriaSection({ historia }: { historia?: string }) {
  if (!historia) {
    return (
      <EmptyState
        title="La historia de la hacienda se está redactando"
        description="Este contenido se publicará próximamente desde el CMS."
      />
    );
  }

  const paragraphs = historia.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

  return (
    <div className="space-y-4 text-base leading-relaxed text-foreground">
      {paragraphs.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  );
}
