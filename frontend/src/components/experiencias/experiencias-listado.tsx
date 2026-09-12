// @spec-anchor: funcionales/catalogo-experiencias
import { EmptyState } from "@/components/ui/empty-state";
import { ExperienciaCard } from "./experiencia-card";
import type { Experiencia } from "@/lib/cms/experiencia";

/** Sin filtros: RF-003 no los pide (a diferencia de
 * funcionales/catalogo-genetica, que sí filtra por tipo de producto). */
export function ExperienciasListado({ experiencias }: { experiencias: Experiencia[] }) {
  if (experiencias.length === 0) {
    return (
      <EmptyState
        title="Todavía no hay experiencias publicadas"
        description="El catálogo se publicará desde el panel de contenido."
      />
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {experiencias.map((experiencia) => (
        <li key={experiencia.id}>
          <ExperienciaCard experiencia={experiencia} />
        </li>
      ))}
    </ul>
  );
}
