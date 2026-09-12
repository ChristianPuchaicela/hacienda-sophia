// @spec-anchor: funcionales/institucional
import type { Metadata } from "next";
import { getInstitucional } from "@/lib/cms/institucional";
import { HistoriaSection } from "@/components/institucional/historia-section";
import { VisionMision } from "@/components/institucional/vision-mision";
import { ValoresGrid } from "@/components/institucional/valores-grid";
import { HitosTimeline } from "@/components/institucional/hitos-timeline";
import { UbicacionMapa } from "@/components/institucional/ubicacion-mapa";
import { CertificacionesGrid } from "@/components/institucional/certificaciones-grid";
import { getCertificaciones } from "@/lib/cms/certificacion";

export const metadata: Metadata = {
  title: "Nosotros",
  description:
    "Conoce la historia, visión, misión, valores y trayectoria de Hacienda Sophia.",
};

export default async function NosotrosPage() {
  const institucional = await getInstitucional();
  const certificaciones = await getCertificaciones();

  return (
    <div className="mx-auto w-full max-w-4xl space-y-16 px-4 py-12 sm:px-6 sm:py-16">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Nosotros</h1>
        <p className="text-muted-foreground">
          La historia, la visión y los valores detrás de Hacienda Sophia.
        </p>
      </header>

      <section aria-labelledby="historia-heading" className="space-y-4">
        <h2 id="historia-heading" className="text-2xl font-semibold tracking-tight">
          Nuestra historia
        </h2>
        <HistoriaSection historia={institucional?.historia} />
      </section>

      <section aria-labelledby="vision-mision-heading" className="space-y-4">
        <h2 id="vision-mision-heading" className="text-2xl font-semibold tracking-tight">
          Visión y misión
        </h2>
        <VisionMision vision={institucional?.vision} mision={institucional?.mision} />
      </section>

      <section aria-labelledby="valores-heading" className="space-y-4">
        <h2 id="valores-heading" className="text-2xl font-semibold tracking-tight">
          Valores corporativos
        </h2>
        <ValoresGrid valores={institucional?.valores} />
      </section>

      <section aria-labelledby="hitos-heading" className="space-y-4">
        <h2 id="hitos-heading" className="text-2xl font-semibold tracking-tight">
          Trayectoria
        </h2>
        <HitosTimeline hitos={institucional?.hitos} />
      </section>

      <section aria-labelledby="ubicacion-heading" className="space-y-4">
        <h2 id="ubicacion-heading" className="text-2xl font-semibold tracking-tight">
          Ubicación
        </h2>
        <UbicacionMapa ubicacion={institucional?.ubicacion} />
      </section>

      <section aria-labelledby="certificaciones-heading" className="space-y-4">
        <h2 id="certificaciones-heading" className="text-2xl font-semibold tracking-tight">
          Certificaciones y Sellos
        </h2>
        <CertificacionesGrid certificaciones={certificaciones} />
      </section>
    </div>
  );
}
