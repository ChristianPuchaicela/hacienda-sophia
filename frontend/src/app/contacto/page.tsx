// @spec-anchor: funcionales/institucional
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { EmptyState } from "@/components/ui/empty-state";
import { UbicacionMapa } from "@/components/institucional/ubicacion-mapa";
import { ContactoForm } from "@/components/contacto/contacto-form";
import { getInstitucional } from "@/lib/cms/institucional";
import { buildWhatsAppLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Escríbenos, encuéntranos en el mapa o contáctanos directo por WhatsApp.",
};

export default async function ContactoPage() {
  const institucional = await getInstitucional();
  const whatsapp = institucional?.redes_sociales?.whatsapp;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-12 px-4 py-12 sm:px-6 sm:py-16">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Contacto</h1>
        <p className="text-muted-foreground">
          Escríbenos por el formulario, por WhatsApp o visítanos.
        </p>
      </header>

      <div className="grid gap-12 lg:grid-cols-2">
        <section aria-labelledby="formulario-heading" className="space-y-4">
          <h2 id="formulario-heading" className="text-2xl font-semibold tracking-tight">
            Envíanos un mensaje
          </h2>
          <ContactoForm />
        </section>

        <div className="space-y-12">
          <section aria-labelledby="whatsapp-heading" className="space-y-4">
            <h2 id="whatsapp-heading" className="text-2xl font-semibold tracking-tight">
              WhatsApp directo
            </h2>
            {whatsapp ? (
              <Button
                size="lg"
                className="bg-[#25D366] text-white hover:bg-[#25D366]/85"
                render={
                  <a
                    href={buildWhatsAppLink(whatsapp.numero, whatsapp.mensaje)}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                <WhatsAppIcon className="size-4" />
                Escribir por WhatsApp
              </Button>
            ) : (
              <EmptyState
                title="WhatsApp directo no disponible por el momento"
                description="El número de contacto se publicará desde el panel de contenido."
              />
            )}
          </section>

          <section aria-labelledby="ubicacion-heading" className="space-y-4">
            <h2 id="ubicacion-heading" className="text-2xl font-semibold tracking-tight">
              Ubicación
            </h2>
            <UbicacionMapa ubicacion={institucional?.ubicacion} />
          </section>
        </div>
      </div>
    </div>
  );
}
