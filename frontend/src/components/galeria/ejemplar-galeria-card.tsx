// @spec-anchor: funcionales/galeria
import Image from "next/image";
import Link from "next/link";
import { EJEMPLAR_TIPO_PRODUCTO_LABELS, type Ejemplar } from "@/lib/cms/ejemplar";

export function EjemplarGaleriaCard({ ejemplar }: { ejemplar: Ejemplar }) {
  const foto = ejemplar.fotos[0];

  return (
    <Link
      href={`/galeria/${ejemplar.slug}`}
      className="group block overflow-hidden rounded-lg border border-border outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div className="relative aspect-[4/3] w-full bg-muted/30">
        {foto ? (
          <Image
            src={foto.url}
            alt={foto.alternativeText || ejemplar.nombre}
            fill
            loading="lazy"
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-200 group-hover:scale-105"
          />
        ) : null}
      </div>
      <div className="space-y-1 p-3">
        <p className="font-medium text-foreground">{ejemplar.nombre}</p>
        <p className="text-sm text-muted-foreground">
          {EJEMPLAR_TIPO_PRODUCTO_LABELS[ejemplar.tipo_producto]}
          {ejemplar.raza ? ` · ${ejemplar.raza}` : ""}
        </p>
      </div>
    </Link>
  );
}
