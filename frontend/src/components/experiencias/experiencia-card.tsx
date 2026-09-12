// @spec-anchor: funcionales/catalogo-experiencias
import Image from "next/image";
import Link from "next/link";
import { DisponibilidadBadge } from "./disponibilidad-badge";
import { formatDuracion, type Experiencia } from "@/lib/cms/experiencia";

export function ExperienciaCard({ experiencia }: { experiencia: Experiencia }) {
  const imagen = experiencia.imagenes[0];
  const duracion = formatDuracion(experiencia.duracion_minutos);

  return (
    <Link
      href={`/experiencias/${experiencia.slug}`}
      className="group block overflow-hidden rounded-lg border border-border outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div className="relative aspect-[4/3] w-full bg-muted/30">
        {imagen ? (
          <Image
            src={imagen.url}
            alt={imagen.alternativeText || experiencia.nombre}
            fill
            loading="lazy"
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-200 group-hover:scale-105"
          />
        ) : null}
        <div className="absolute top-2 left-2">
          <DisponibilidadBadge experiencia={experiencia} />
        </div>
      </div>
      <div className="space-y-1 p-3">
        <p className="font-medium text-foreground">{experiencia.nombre}</p>
        <p className="text-sm text-muted-foreground">
          {duracion ? `${duracion} · ` : ""}
          {new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" }).format(
            experiencia.precio,
          )}
        </p>
      </div>
    </Link>
  );
}
