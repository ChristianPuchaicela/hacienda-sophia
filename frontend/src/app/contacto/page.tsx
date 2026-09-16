// @spec-anchor: funcionales/institucional
// @spec-anchor: diseno/sistema-tipografico
// @spec-anchor: diseno/sistema-de-color-y-espaciado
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
  alternates: { canonical: "/contacto" },
};

export default async function ContactoPage() {
  const institucional = await getInstitucional();
  const faqs = await getFaqs();
  const whatsapp = institucional?.redes_sociales?.whatsapp;

  return (
    <div className="w-full flex flex-col">
      <PageHero 
        title="Contacto"
        subtitle="Escríbenos por el formulario, por WhatsApp o visítanos."
        backgroundImage="/contacto/hacienda-sophia-brahmans-ecuador.mp4"
      />
      
      <div className="flex flex-col gap-24 md:gap-32 pb-24 md:pb-32 pt-16 md:pt-24">
        
        {/* Sección Principal de Contacto: Asimétrica 2 Columnas */}
        <section aria-labelledby="contacto-heading" className="mx-auto w-full max-w-[1400px] px-4 sm:px-6">
          <div className="grid gap-12 lg:gap-24 lg:grid-cols-[1fr_1fr] items-start">
            
            {/* Formulario (Izquierda) */}
            <div className="space-y-8 rounded-3xl border border-zinc-200 bg-white p-8 sm:p-12 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
              <div className="space-y-3">
                <h2 id="formulario-heading" className="text-3xl md:text-4xl font-serif font-bold tracking-tight text-primary">
                  Envíanos un mensaje
                </h2>
                <div className="h-1 w-12 bg-primary rounded-full"></div>
                <p className="text-muted-foreground pt-2">
                  Completa el formulario y nuestro equipo te responderá a la brevedad.
                </p>
              </div>
              <ContactoForm />
            </div>

            {/* Información Directa / WhatsApp / Mapa (Derecha) */}
            <div className="space-y-12 lg:sticky lg:top-32">
              <div className="space-y-6">
                <h2 id="whatsapp-heading" className="text-3xl md:text-4xl font-serif font-bold tracking-tight text-primary">
                  WhatsApp directo
                </h2>
                <div className="h-1 w-12 bg-primary rounded-full"></div>
                
                {whatsapp ? (
                  <WhatsAppButton
                    numero={whatsapp.numero}
                    mensaje={whatsapp.mensaje}
                    size="lg"
                    label="Escribir por WhatsApp"
                    className="w-full sm:w-auto px-8 py-6 text-lg rounded-2xl shadow-lg hover:-translate-y-1 transition-transform"
                  />
                ) : (
                  <EmptyState
                    title="WhatsApp directo no disponible por el momento"
                    description="El número de contacto se publicará desde el panel de contenido."
                  />
                )}
              </div>

              <div className="space-y-6 pt-8 border-t border-border">
                <h2 id="ubicacion-heading" className="text-3xl md:text-4xl font-serif font-bold tracking-tight text-primary">
                  Nuestra Ubicación
                </h2>
                <div className="h-1 w-12 bg-primary rounded-full"></div>
                <div className="rounded-3xl overflow-hidden shadow-lg border border-border/50">
                  <UbicacionMapa ubicacion={institucional?.ubicacion} />
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* FAQ Section */}
        {faqs.length > 0 && (
          <section aria-labelledby="faq-heading" className="w-full bg-zinc-50 dark:bg-zinc-900/20 border-y border-border py-24 px-4 sm:px-6">
            <div className="mx-auto max-w-4xl space-y-12">
              <div className="flex flex-col items-center text-center space-y-6 max-w-4xl mx-auto mb-4">
                <div className="flex items-center justify-center gap-4 sm:gap-6 w-full">
                  <div className="h-1 w-12 sm:w-20 bg-primary rounded-full"></div>
                  <h2 id="faq-heading" className="text-4xl md:text-5xl font-serif font-bold tracking-tight text-primary">
                    Preguntas Frecuentes
                  </h2>
                  <div className="h-1 w-12 sm:w-20 bg-primary rounded-full"></div>
                </div>
                <p className="text-muted-foreground text-lg pt-4 max-w-2xl mx-auto">
                  Respuestas rápidas a las consultas más comunes sobre nuestros ejemplares genéticos y experiencias de agroturismo.
                </p>
              </div>
              <FaqList faqs={faqs} />
            </div>
          </section>
        )}
        
      </div>
    </div>
  );
}
