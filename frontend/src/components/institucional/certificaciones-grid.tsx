import Image from "next/image";
import { EmptyState } from "@/components/ui/empty-state";
import type { Certificacion } from "@/lib/cms/certificacion";

export function CertificacionesGrid({ certificaciones }: { certificaciones?: Certificacion[] }) {
  if (!certificaciones || certificaciones.length === 0) {
    return (
      <EmptyState
        title="Certificaciones pendientes de publicar"
        description="Estamos trabajando en esto. Vuelve pronto."
      />
    );
  }

  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {certificaciones.map((cert) => (
        <li key={cert.id} className="flex flex-col items-center overflow-hidden rounded-lg border border-border bg-card text-card-foreground p-6 text-center">
          {cert.imagen_sello && (
            <div className="relative mb-4 h-24 w-24 shrink-0">
              <Image
                src={cert.imagen_sello.url}
                alt={`Sello de certificación ${cert.nombre}`}
                fill
                sizes="96px"
                className="object-contain"
              />
            </div>
          )}
          <h3 className="font-semibold text-lg">{cert.nombre}</h3>
          {cert.entidad_emisora && (
            <p className="text-sm font-medium text-muted-foreground mt-1">
              {cert.entidad_emisora}
            </p>
          )}
          {cert.fecha && (
            <p className="text-xs text-muted-foreground mt-1">
              {new Date(cert.fecha).toLocaleDateString("es-EC", { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          )}
          {cert.descripcion && (
            <p className="mt-3 text-sm text-muted-foreground">
              {cert.descripcion}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}