"use client";
// @spec-anchor: funcionales/catalogo-genetica
import { useMemo, useState, type ReactNode } from "react";
import { cn } from "cn";
import { EmptyState } from "@/components/ui/empty-state";
import { EjemplarCard } from "./ejemplar-card";
import {
  EJEMPLAR_TIPOS_PRODUCTO,
  EJEMPLAR_TIPO_PRODUCTO_LABELS,
  type Ejemplar,
  type EjemplarTipoProducto,
} from "@/lib/cms/ejemplar";

const TODOS = "todos" as const;

/** Filtro por tipo de producto (toro/novilla/semen/embrión) — la
 * descripción de RF-004 los nombra explícitamente. En memoria, sin recargar
 * la página, mismo patrón que funcionales/galeria. */
export function GeneticaExplorer({ ejemplares }: { ejemplares: Ejemplar[] }) {
  const [tipo, setTipo] = useState<EjemplarTipoProducto | typeof TODOS>(TODOS);

  const filtrados = useMemo(
    () => (tipo === TODOS ? ejemplares : ejemplares.filter((e) => e.tipo_producto === tipo)),
    [ejemplares, tipo],
  );

  if (ejemplares.length === 0) {
    return (
      <EmptyState
        title="Todavía no hay ejemplares publicados"
        description="El catálogo se publicará desde el panel de contenido."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por tipo">
        <FiltroChip active={tipo === TODOS} onClick={() => setTipo(TODOS)}>
          Todos
        </FiltroChip>
        {EJEMPLAR_TIPOS_PRODUCTO.map((t) => (
          <FiltroChip key={t} active={tipo === t} onClick={() => setTipo(t)}>
            {EJEMPLAR_TIPO_PRODUCTO_LABELS[t]}
          </FiltroChip>
        ))}
      </div>

      {filtrados.length === 0 ? (
        <EmptyState
          title="Sin resultados para este filtro"
          description="Prueba con otro tipo de producto."
        />
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtrados.map((ejemplar) => (
            <li key={ejemplar.id}>
              <EjemplarCard ejemplar={ejemplar} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FiltroChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
        active
          ? "border-transparent bg-primary text-primary-foreground"
          : "border-border bg-background text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
