// @spec-anchor: funcionales/motor-reservas
// @spec-anchor: pagos/kushki
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldCheck, Construction } from "lucide-react";
import { getExperienciaBySlug, puedeReservarse } from "@/lib/cms/experiencia";
import { getInstitucional } from "@/lib/cms/institucional";
import { ReservaWizard } from "@/components/reservas/reserva-wizard";
import { WhatsAppButton } from "@/components/social/whatsapp-button";

/** pagos/kushki: mientras el cliente no entregue sus credenciales reales de
 * Kushki, `NEXT_PUBLIC_KUSHKI_PUBLIC_MERCHANT_ID` queda vacío (ver
 * frontend/.env.example) — en ese estado no tiene sentido dejar avanzar el
 * flujo de pago real (fallaría al cobrar), así que se muestra un aviso en
 * vez del wizard. Se resuelve solo (sin volver a tocar código) en cuanto se
 * complete esa variable con las credenciales de producción. */
const PAGOS_CONFIGURADOS = Boolean(process.env.NEXT_PUBLIC_KUSHKI_PUBLIC_MERCHANT_ID);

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
  const [experiencia, institucional] = await Promise.all([
    getExperienciaBySlug(slug),
    getInstitucional(),
  ]);

  if (!experiencia || !puedeReservarse(experiencia)) {
    notFound();
  }

  const whatsapp = institucional?.redes_sociales?.whatsapp;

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
          {PAGOS_CONFIGURADOS ? (
            <div className="flex items-center gap-2 text-emerald-600">
              <ShieldCheck className="w-5 h-5" />
              <span className="text-sm font-semibold tracking-wide">PAGO SEGURO</span>
            </div>
          ) : null}
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 md:py-16">
        <div className="mb-8 space-y-1">
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-foreground">
            Reservar {experiencia.nombre}
          </h1>
          <p className="text-sm text-muted-foreground">
            ${experiencia.precio.toFixed(2)} por persona · hasta {experiencia.capacidad_maxima}{" "}
            {experiencia.capacidad_maxima === 1 ? "persona" : "personas"}
          </p>
        </div>

        {PAGOS_CONFIGURADOS ? (
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 shadow-xl border border-border">
            <ReservaWizard
              experienciaId={experiencia.documentId}
              precioUsd={experiencia.precio}
              capacidadMaxima={experiencia.capacidad_maxima}
              nombreExperiencia={experiencia.nombre}
            />
          </div>
        ) : (
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-8 sm:p-10 shadow-xl border border-border text-center space-y-4">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
              <Construction className="size-7" />
            </div>
            <h2 className="text-xl font-serif font-bold text-foreground">
              Estamos trabajando en esto
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              El pago en línea para esta experiencia todavía no está disponible — estamos
              terminando de habilitarlo. Mientras tanto, escríbenos directo y coordinamos tu
              reserva contigo.
            </p>
            {whatsapp ? (
              <div className="pt-2">
                <WhatsAppButton
                  numero={whatsapp.numero}
                  mensaje={`Hola, quiero reservar "${experiencia.nombre}"`}
                  size="lg"
                  label={`Reservar "${experiencia.nombre}" por WhatsApp`}
                />
              </div>
            ) : null}
          </div>
        )}
      </main>
    </div>
  );
}
