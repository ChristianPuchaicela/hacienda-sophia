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
import { motion, AnimatePresence } from "framer-motion";

const TODAS_CATEGORIAS = "todas" as const;
const TODOS_ANIOS = "todos" as const;
const TODAS_FERIAS = "todas" as const;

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
      {/* Filtros */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex flex-wrap gap-2 p-1 bg-muted/50 rounded-[2rem] border border-border/50" role="group" aria-label="Filtrar por categoría">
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
            <div className="relative">
              <select
                value={anio}
                onChange={(event) => setAnio(event.target.value)}
                aria-label="Filtrar por año"
                className="appearance-none rounded-full border border-border/50 bg-background/50 backdrop-blur-sm pl-4 pr-10 py-2 text-sm font-medium hover:bg-muted/50 transition-colors focus:ring-2 focus:ring-primary/20 outline-none"
              >
                <option value={TODOS_ANIOS}>Todos los años</option>
                {anios.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-muted-foreground">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          ) : null}

          {ferias.length > 0 ? (
            <div className="relative">
              <select
                value={feria}
                onChange={(event) => setFeria(event.target.value)}
                aria-label="Filtrar por feria"
                className="appearance-none rounded-full border border-border/50 bg-background/50 backdrop-blur-sm pl-4 pr-10 py-2 text-sm font-medium hover:bg-muted/50 transition-colors focus:ring-2 focus:ring-primary/20 outline-none"
              >
                <option value={TODAS_FERIAS}>Todas las ferias</option>
                {ferias.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-muted-foreground">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {filtrados.length === 0 ? (
        <EmptyState
          title="Sin resultados para estos filtros"
          description="Prueba con otra combinación de categoría, año o feria."
        />
      ) : (
        <motion.ul layout className="columns-2 sm:columns-3 lg:columns-4 xl:columns-5 gap-4">
          <AnimatePresence mode="popLayout">
            {filtrados.map((item) => (
              <motion.li
                layout
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -20 }}
                transition={{ duration: 0.4, type: "spring", bounce: 0.3 }}
                key={item.id}
                className="break-inside-avoid mb-4 group"
              >
                <div className="relative rounded-2xl overflow-hidden bg-muted shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1">
                  <GaleriaCard item={item} onOpen={() => abrirFoto(item)} />
                  {/* Subtle overlay effect on hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}

      {/* Lightbox Premium Glassmorphism */}
      <Dialog
        open={seleccionado !== null}
        onOpenChange={(open) => {
          if (!open) setSeleccionado(null);
        }}
      >
        {seleccionado ? (
          <DialogPopup className="max-w-6xl p-4 bg-zinc-950/80 backdrop-blur-2xl border-white/10 shadow-2xl overflow-hidden rounded-3xl">
            <DialogTitle className="sr-only">
              {GALERIA_CATEGORIA_LABELS[seleccionado.categoria]} — {seleccionado.anio}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {seleccionado.archivo?.alternativeText ||
                `${GALERIA_CATEGORIA_LABELS[seleccionado.categoria]} — ${seleccionado.anio}`}
            </DialogDescription>

            <div className="relative flex flex-col h-[80vh]">
              {seleccionado.archivo ? (
                <div className="relative flex-1 w-full overflow-hidden rounded-2xl">
                  <Image
                    src={seleccionado.archivo.url}
                    alt={seleccionado.archivo.alternativeText || ""}
                    fill
                    sizes="(min-width: 1024px) 1200px, 95vw"
                    className="object-contain"
                    priority
                  />
                </div>
              ) : null}

              <div className="flex items-center justify-between px-6 py-4 mt-4 bg-white/5 rounded-2xl border border-white/10">
                <div className="flex items-center gap-3 text-sm text-zinc-300 font-medium">
                  <span className="px-3 py-1 rounded-full bg-white/10 text-white">
                    {GALERIA_CATEGORIA_LABELS[seleccionado.categoria]}
                  </span>
                  <span>{seleccionado.anio}</span>
                  {seleccionado.feria ? (
                    <>
                      <span className="opacity-50">•</span>
                      <span className="text-zinc-400">{seleccionado.feria}</span>
                    </>
                  ) : ""}
                </div>
                <ShareButton
                  title={`${GALERIA_CATEGORIA_LABELS[seleccionado.categoria]} — ${seleccionado.anio}`}
                  url={typeof window !== "undefined" ? window.location.href : ""}
                />
              </div>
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
        "relative rounded-[1.5rem] px-5 py-2 text-sm font-medium transition-colors",
        active
          ? "text-primary-foreground"
          : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
      )}
    >
      {active && (
        <motion.div
          layoutId="activeGaleriaFilter"
          className="absolute inset-0 bg-primary rounded-[1.5rem] shadow-sm"
          initial={false}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      )}
      <span className="relative z-10">{children}</span>
    </button>
  );
}
