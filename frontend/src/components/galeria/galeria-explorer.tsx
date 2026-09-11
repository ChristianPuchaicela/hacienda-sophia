"use client";
// @spec-anchor: funcionales/galeria
import { useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import { cn } from "cn";
import { EmptyState } from "@/components/ui/empty-state";
import { Dialog, DialogPopup, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  GALERIA_CATEGORIAS,
  GALERIA_CATEGORIA_LABELS,
  type GaleriaCategoria,
  type GaleriaItem,
} from "@/lib/cms/galeria";
import { GaleriaCard } from "./galeria-card";
import { ShareButton } from "./share-button";
import { trackEvent } from "@/lib/analytics/track";

const TODAS_CATEGORIAS = "todas" as const;
const TODOS_ANIOS = "todos" as const;
const TODAS_FERIAS = "todas" as const;

/**
 * Filtros (categoría + año + feria, combinables) + grilla + lightbox — todo
 * en un Client Component porque RF-005 pide que los filtros no recarguen la
 * página; el listado ya se trajo del servidor (ver app/galeria/page.tsx) y
 * acá solo se filtra en memoria.
 */
export function GaleriaExplorer({ items }: { items: GaleriaItem[] }) {
  const [categoria, setCategoria] = useState<GaleriaCategoria | typeof TODAS_CATEGORIAS>(
    TODAS_CATEGORIAS,
  );
  const [anio, setAnio] = useState<string>(TODOS_ANIOS);
  const [feria, setFeria] = useState<string>(TODAS_FERIAS);
  const [seleccionado, setSeleccionado] = useState<GaleriaItem | null>(null);

  const anios = useMemo(
    () => Array.from(new Set(items.map((item) => item.anio))).sort((a, b) => b - a),
    [items],
  );
  const ferias = useMemo(
    () =>
      Array.from(
        new Set(items.map((item) => item.feria).filter((f): f is string => Boolean(f))),
      ).sort((a, b) => a.localeCompare(b)),
    [items],
  );

  const filtrados = useMemo(
    () =>
      items.filter((item) => {
        if (categoria !== TODAS_CATEGORIAS && item.categoria !== categoria) return false;
        if (anio !== TODOS_ANIOS && String(item.anio) !== anio) return false;
        if (feria !== TODAS_FERIAS && item.feria !== feria) return false;
        return true;
      }),
    [items, categoria, anio, feria],
  );

  function abrirFoto(item: GaleriaItem) {
    setSeleccionado(item);
    // ANL: `gallery_view` — "Imagen ampliada en galería" (ver specs/05-analytics/ga4-eventos.md).
    trackEvent("gallery_view", { category: item.categoria, year: item.anio });
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Todavía no hay contenido publicado en la galería"
        description="Las fotos se publicarán desde el panel de contenido."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoría">
        <FiltroChip
          active={categoria === TODAS_CATEGORIAS}
          onClick={() => setCategoria(TODAS_CATEGORIAS)}
        >
          Todas
        </FiltroChip>
        {GALERIA_CATEGORIAS.map((cat) => (
          <FiltroChip key={cat} active={categoria === cat} onClick={() => setCategoria(cat)}>
            {GALERIA_CATEGORIA_LABELS[cat]}
          </FiltroChip>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        {anios.length > 0 ? (
          <select
            value={anio}
            onChange={(event) => setAnio(event.target.value)}
            aria-label="Filtrar por año"
            className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
          >
            <option value={TODOS_ANIOS}>Todos los años</option>
            {anios.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        ) : null}

        {ferias.length > 0 ? (
          <select
            value={feria}
            onChange={(event) => setFeria(event.target.value)}
            aria-label="Filtrar por feria"
            className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
          >
            <option value={TODAS_FERIAS}>Todas las ferias</option>
            {ferias.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      {filtrados.length === 0 ? (
        <EmptyState
          title="Sin resultados para estos filtros"
          description="Prueba con otra combinación de categoría, año o feria."
        />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filtrados.map((item) => (
            <li key={item.id}>
              <GaleriaCard item={item} onOpen={() => abrirFoto(item)} />
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={seleccionado !== null}
        onOpenChange={(open) => {
          if (!open) setSeleccionado(null);
        }}
      >
        {seleccionado ? (
          <DialogPopup className="max-w-3xl p-2">
            <DialogTitle className="sr-only">
              {GALERIA_CATEGORIA_LABELS[seleccionado.categoria]} — {seleccionado.anio}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {seleccionado.archivo?.alternativeText ||
                `${GALERIA_CATEGORIA_LABELS[seleccionado.categoria]} — ${seleccionado.anio}`}
            </DialogDescription>

            {seleccionado.archivo ? (
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md">
                <Image
                  src={seleccionado.archivo.url}
                  alt={seleccionado.archivo.alternativeText || ""}
                  fill
                  sizes="(min-width: 1024px) 768px, 90vw"
                  className="object-contain"
                />
              </div>
            ) : null}

            <div className="flex items-center justify-between px-2 pt-2 text-sm text-muted-foreground">
              <span>
                {GALERIA_CATEGORIA_LABELS[seleccionado.categoria]} · {seleccionado.anio}
                {seleccionado.feria ? ` · ${seleccionado.feria}` : ""}
              </span>
              <ShareButton
                title={`${GALERIA_CATEGORIA_LABELS[seleccionado.categoria]} — ${seleccionado.anio}`}
                url={typeof window !== "undefined" ? window.location.href : ""}
              />
            </div>
          </DialogPopup>
        ) : null}
      </Dialog>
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
