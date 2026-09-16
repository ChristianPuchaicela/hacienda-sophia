// @spec-anchor: funcionales/paginas-legales
// @spec-anchor: diseno/sistema-tipografico
import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = {
  title: "Aviso Legal",
  description: "Aviso legal e identificación del titular de Hacienda Sophia.",
  alternates: { canonical: "/aviso-legal" },
  robots: { index: false, follow: true },
};

export default function AvisoLegalPage() {
  return (
    <div className="w-full bg-zinc-50 dark:bg-zinc-950 min-h-screen">
      <div className="mx-auto w-full container px-4 sm:px-6 py-24 md:py-32">
        <div className="max-w-3xl mx-auto space-y-4 mb-12">
          <h1 className="text-4xl md:text-5xl font-serif font-bold tracking-tight text-primary">
            Aviso Legal
          </h1>
          <div className="h-1 w-20 bg-primary rounded-full" />
        </div>

        <div className="max-w-3xl mx-auto prose prose-zinc dark:prose-invert text-foreground/80 space-y-8">
          <section className="space-y-3">
            <h2 className="text-2xl font-serif font-bold tracking-tight text-foreground">
              1. Identificación del titular
            </h2>
            <EmptyState
              title="Datos de identificación pendientes de confirmar"
              description="Razón social exacta, RUC/identificación fiscal, dirección fiscal, responsable legal y correo de contacto legal — el equipo de Hacienda Sophia debe confirmar estos datos antes de publicar esta página."
            />
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-serif font-bold tracking-tight text-foreground">
              2. Objeto del sitio
            </h2>
            <p>
              Este sitio web (haciendasophia.com) tiene como objeto informar
              sobre la genética Brahman, las experiencias de agroturismo y los
              eventos de Hacienda Sophia, permitir el contacto con la hacienda
              y, cuando corresponda, la reserva y el pago de experiencias.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-serif font-bold tracking-tight text-foreground">
              3. Propiedad intelectual
            </h2>
            <p>
              Los textos, imágenes, videos, logotipos y demás contenido
              publicados en este sitio pertenecen a Hacienda Sophia o se
              utilizan con la autorización correspondiente. No está permitida
              su reproducción total o parcial sin autorización previa.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-serif font-bold tracking-tight text-foreground">
              4. Enlaces a terceros
            </h2>
            <p>
              Este sitio incluye enlaces a servicios de terceros (WhatsApp,
              Instagram, TikTok, Facebook, Google Maps y, cuando esté activo,
              la pasarela de pagos Kushki). Hacienda Sophia no es responsable
              del contenido ni de las políticas de privacidad de esos sitios
              externos.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-serif font-bold tracking-tight text-foreground">
              5. Legislación aplicable
            </h2>
            <p>
              Este aviso legal se rige por la legislación de la República del
              Ecuador. Para conocer qué datos personales se recopilan a
              través de este sitio y cómo se gestionan, consulta la{" "}
              <a href="/politica-privacidad" className="underline hover:text-primary">
                Política de Privacidad
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
