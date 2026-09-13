// @spec-anchor: funcionales/motor-reservas
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getExperienciaBySlug, puedeReservarse } from "@/lib/cms/experiencia";
import { ReservaWizard } from "@/components/reservas/reserva-wizard";

export async function generateMetadata(
  props: PageProps<"/pagos/experiencia/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const experiencia = await getExperienciaBySlug(slug);
  if (!experiencia) return { title: "Experiencia no encontrada" };
  return { title: `Reservar — ${experiencia.nombre}` };
}

/**
 * RF-007/RF-008 — página real de reserva + pago, enlazada desde
 * /experiencias/[slug] ("Proceder al Pago"). Antes de este spec, ese
 * enlace apuntaba a una ruta que no existía. `/pagos/prueba` sigue
 * existiendo como harness manual (monto y reservaId fijos) — esta página
 * es el flujo real contra una Experiencia y un `precio`/`capacidad_maxima`
 * verdaderos.
 */
export default async function PagoExperienciaPage(props: PageProps<"/pagos/experiencia/[slug]">) {
  const { slug } = await props.params;
  const experiencia = await getExperienciaBySlug(slug);

  if (!experiencia || !puedeReservarse(experiencia)) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="border-b bg-white dark:bg-zinc-900 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link
            href={`/experiencias/${experiencia.slug}`}
            className="flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Volver
          </Link>
          <div className="flex items-center gap-2 text-emerald-600">
            <ShieldCheck className="w-5 h-5" />
            <span className="text-sm font-semibold tracking-wide">PAGO SEGURO</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-10 md:py-16">
        <div className="mb-8 space-y-1">
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-foreground">
            Reservar {experiencia.nombre}
          </h1>
          <p className="text-sm text-muted-foreground">
            ${experiencia.precio.toFixed(2)} por persona · hasta {experiencia.capacidad_maxima}{" "}
            {experiencia.capacidad_maxima === 1 ? "persona" : "personas"}
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 shadow-xl border border-border">
          <ReservaWizard
            experienciaId={experiencia.documentId}
            precioUsd={experiencia.precio}
            capacidadMaxima={experiencia.capacidad_maxima}
            nombreExperiencia={experiencia.nombre}
          />
        </div>
      </main>
    </div>
  );
}
