// @spec-anchor: pagos/kushki
//
// Página de prueba para el sandbox de Kushki (PAG-001/PAG-002) simulando 
// un Checkout Premium para la Hacienda Sophia, incorporando las políticas 
// de cancelación (POL-001..008).

import type { Metadata } from "next";
import { PaymentSelector } from "@/components/pagos/payment-selector";
import { getPoliticaCancelacion } from "@/lib/cms/politica-cancelacion";
import { RichText } from "@/components/ui/rich-text";
import { Info, ShieldCheck, CreditCard, ChevronLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

// auditoría 2026-09-16: página de prueba de sandbox, nunca debe indexarse.
export const metadata: Metadata = {
  title: "Prueba de pago (sandbox)",
  robots: { index: false, follow: false },
};

const MONTO_DE_PRUEBA_USD = 10;

export default async function PruebaPagoKushkiPage() {
  const politica = await getPoliticaCancelacion();

  let textoParseado = politica?.texto_politica || "";
  if (politica?.plazos_horas && textoParseado) {
    const plazos = politica.plazos_horas;
    textoParseado = textoParseado
      .replace(/{reembolso_completo_horas}/g, String(plazos.reembolso_completo_horas))
      .replace(/{reembolso_parcial_horas}/g, String(plazos.reembolso_parcial_horas))
      .replace(/{reembolso_porcentaje}/g, String(plazos.reembolso_parcial_porcentaje))
      .replace(/{reembolso_parcial_porcentaje}/g, String(plazos.reembolso_parcial_porcentaje))
      .replace(/{verificacion_sla_horas}/g, String(plazos.verificacion_sla_horas_habiles))
      .replace(/{verificacion_sla_horas_habiles}/g, String(plazos.verificacion_sla_horas_habiles));
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      
      {/* Header Minimalista */}
      <header className="border-b bg-white dark:bg-zinc-900 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Volver
          </Link>
          <div className="flex items-center space-x-2 text-emerald-600">
            <ShieldCheck className="w-5 h-5" />
            <span className="text-sm font-semibold tracking-wide">PAGO SEGURO SSL</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Columna Izquierda: Resumen y Políticas */}
          <div className="lg:col-span-5 space-y-8 order-2 lg:order-1">
            
            {/* Resumen de Compra Mock */}
            <div className="bg-white dark:bg-zinc-900 rounded-3xl p-8 shadow-sm border border-border">
              <h2 className="text-2xl font-serif font-bold text-foreground mb-6">Resumen de tu reserva</h2>
              
              <div className="flex gap-4 mb-6 pb-6 border-b border-border/50">
                <div className="relative w-24 h-24 rounded-2xl overflow-hidden shrink-0">
                  <Image 
                    src="/hero/hacienda-sophia-nosotros-ecuador.jpg" 
                    alt="Experiencia"
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-col justify-center">
                  <h3 className="font-semibold text-lg">Visita Guiada VIP</h3>
                  <p className="text-sm text-muted-foreground">Sáb, 15 de Noviembre • 10:00 AM</p>
                  <p className="text-sm text-muted-foreground">2 Adultos</p>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">${MONTO_DE_PRUEBA_USD.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Impuestos</span>
                  <span className="font-medium">$0.00</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-border font-semibold text-lg">
                  <span>Total (USD)</span>
                  <span>${MONTO_DE_PRUEBA_USD.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Política de Cancelación */}
            <div className="bg-zinc-100 dark:bg-zinc-800/50 rounded-3xl p-8 border border-border/50">
              <div className="flex items-center gap-2 mb-4">
                <Info className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-lg">Políticas de Cancelación</h3>
              </div>
              
              {textoParseado ? (
                <div className="prose prose-sm dark:prose-invert prose-zinc text-muted-foreground">
                  <RichText text={textoParseado} />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Puedes cancelar tu reserva y obtener un reembolso completo hasta 48 horas antes de la experiencia. Las cancelaciones posteriores no son reembolsables.
                </p>
              )}
            </div>
            
          </div>

          {/* Columna Derecha: Formulario de Pago Kushki */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="bg-white dark:bg-zinc-900 rounded-3xl p-8 sm:p-10 shadow-xl border border-border relative overflow-hidden">
              
              {/* Decoración Superior */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary via-emerald-400 to-primary"></div>
              
              <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-primary/10 rounded-xl text-primary">
                  <CreditCard className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-serif font-bold text-foreground">
                    Detalles de Pago
                  </h1>
                  <p className="text-sm text-muted-foreground mt-1">
                    Completa tu pago de forma segura con Kushki
                  </p>
                </div>
              </div>

              <PaymentSelector amountUsd={MONTO_DE_PRUEBA_USD} reservaId="prueba-manual" />

            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
