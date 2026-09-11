// @spec-anchor: funcionales/institucional
import { EmptyState } from "@/components/ui/empty-state";
import { RichText } from "@/components/ui/rich-text";

/** Renderiza el campo `historia` (rich text clásico de Strapi). */
export function HistoriaSection({ historia }: { historia?: string }) {
  if (!historia) {
    return (
      <EmptyState
        title="La historia de la hacienda se está redactando"
        description="Este contenido se publicará próximamente desde el CMS."
      />
    );
  }

  return <RichText text={historia} />;
}
