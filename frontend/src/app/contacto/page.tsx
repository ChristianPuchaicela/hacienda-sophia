// @spec-anchor: funcionales/institucional
import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/empty-state";
import { UbicacionMapa } from "@/components/institucional/ubicacion-mapa";
import { ContactoForm } from "@/components/contacto/contacto-form";
import { WhatsAppButton } from "@/components/social/whatsapp-button";
import { getInstitucional } from "@/lib/cms/institucional";
import { getFaqs } from "@/lib/cms/faq";
import { FaqList } from "@/components/institucional/faq-list";
import { PageHero } from "@/components/layout/page-hero";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Escríbenos, encuéntranos en el mapa o contáctanos directo por WhatsApp.",
};

export default async function ContactoPage() {
  const institucional = await getInstitucional();
  const faqs = await getFaqs();
  const whatsapp = institucional?.redes_sociales?.whatsapp;

  return (
    <div className="w-full">
      <PageHero 
        title="Contacto"
        subtitle="Escríbenos por el formulario, por WhatsApp o visítanos."
      />
      
      <div className="mx-auto w-full container space-y-12 px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-2">
        <section aria-labelledby="formulario-heading" className="space-y-4">
          <h2 id="formulario-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
            Envíanos un mensaje
          </h2>
          <ContactoForm />
        </section>

        <div className="space-y-12">
          <section aria-labelledby="whatsapp-heading" className="space-y-4">
            <h2 id="whatsapp-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
              WhatsApp directo
            </h2>
            {whatsapp ? (
              <WhatsAppButton
                numero={whatsapp.numero}
                mensaje={whatsapp.mensaje}
                size="lg"
                label="Escribir por WhatsApp"
              />
            ) : (
              <EmptyState
                title="WhatsApp directo no disponible por el momento"
                description="El número de contacto se publicará desde el panel de contenido."
              />
            )}
          </section>

          <section aria-labelledby="ubicacion-heading" className="space-y-4">
            <h2 id="ubicacion-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
              Ubicación
            </h2>
            <UbicacionMapa ubicacion={institucional?.ubicacion} />
          </section>
        </div>
      </div>

      <section aria-labelledby="faq-heading" className="space-y-4 mt-16 pt-12 border-t border-border">
        <h2 id="faq-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
          Preguntas Frecuentes
        </h2>
        <p className="text-muted-foreground mb-6">
          Respuestas rápidas a las consultas más comunes sobre nuestros ejemplares y servicios.
        </p>
        <FaqList faqs={faqs} />
      </section>
    </div>
    </div>
  );
}
