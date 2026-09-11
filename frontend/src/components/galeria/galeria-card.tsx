// @spec-anchor: funcionales/galeria
import Image from "next/image";
import { GALERIA_CATEGORIA_LABELS, type GaleriaItem } from "@/lib/cms/galeria";

/** Una celda de la grilla. Es un `<button>` (no un link) porque abre el
 * lightbox en la misma página — RF-005 pide que los filtros no recarguen la
 * página, y lo mismo aplica a ver la foto en grande. */
export function GaleriaCard({ item, onOpen }: { item: GaleriaItem; onOpen: () => void }) {
  const etiqueta = `${GALERIA_CATEGORIA_LABELS[item.categoria]} — ${item.anio}`;

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Ver foto: ${etiqueta}`}
      className="group relative block aspect-[4/3] w-full overflow-hidden rounded-lg border border-border bg-muted/30 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {item.archivo ? (
        <Image
          src={item.archivo.url}
          alt={item.archivo.alternativeText || etiqueta}
          fill
          loading="lazy"
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-200 group-hover:scale-105"
        />
      ) : null}

      {item.destacado ? (
        <span className="absolute top-2 left-2 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
          Destacado
        </span>
      ) : null}

      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2 py-1.5 text-left text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
        {etiqueta}
      </span>
    </button>
  );
}
