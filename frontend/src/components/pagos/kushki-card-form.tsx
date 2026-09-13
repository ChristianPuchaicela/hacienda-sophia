// @spec-anchor: pagos/kushki
"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogPopup, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { cn } from "cn";
import { createKushkiCharge, kushkiPublicConfig } from "@/lib/pagos/kushki-client";
import type { ICard } from "@kushki/js-sdk/Card";

/**
 * PAG-001 — Formulario de tarjeta con los "Hosted Fields" de Kushki: los
 * campos (número, cvv, vencimiento, nombre) se renderizan dentro de
 * iframes servidos por Kushki, así que el número de tarjeta y el cvv
 * nunca llegan al DOM de este sitio ni a nuestro backend — solo el
 * `token` que Kushki entrega tras validar el formulario (reduce el
 * alcance de cumplimiento PCI DSS a "SAQ A", ver criterios de seguridad
 * en specs/04-pagos-y-reservas/kushki.md).
 *
 * El SDK (`@kushki/js-sdk`) solo puede inicializarse en el navegador, por
 * eso este componente es Client Component y la carga del SDK ocurre en un
 * `useEffect` (import dinámico), no en el render inicial.
 */

type EstadoPago =
  | { paso: "cargando-sdk" }
  | { paso: "listo" }
  | { paso: "procesando" }
  | { paso: "aprobado"; ticketNumber?: string }
  | { paso: "rechazado"; mensaje: string }
  | { paso: "error"; mensaje: string };

export interface KushkiCardFormProps {
  /** Monto a cobrar, en dólares (ej. 45.50). */
  amountUsd: number;
  /** Reserva asociada al cobro (PAG-002 la usa para enlazar el resultado). */
  reservaId: string;
  className?: string;
}

export function KushkiCardForm({ amountUsd, reservaId, className }: KushkiCardFormProps) {
  const idBase = useId().replace(/:/g, "");
  const cardholderNameId = `kushki-cardholder-${idBase}`;
  const cardNumberId = `kushki-card-number-${idBase}`;
  const expirationDateId = `kushki-expiration-${idBase}`;
  const cvvId = `kushki-cvv-${idBase}`;

  const cardInstanceRef = useRef<ICard | null>(null);
  const [estado, setEstado] = useState<EstadoPago>({ paso: "cargando-sdk" });
  const router = useRouter();

  useEffect(() => {
    let cancelado = false;

    async function iniciar() {
      const { publicCredentialId, inTest } = kushkiPublicConfig();
      if (!publicCredentialId) {
        setEstado({
          paso: "error",
          mensaje:
            "Falta configurar NEXT_PUBLIC_KUSHKI_PUBLIC_MERCHANT_ID (ver frontend/.env.example).",
        });
        return;
      }

      try {
        const [{ init }, { initCardToken }] = await Promise.all([
          import("@kushki/js-sdk"),
          import("@kushki/js-sdk/Card"),
        ]);

        const kushkiInstance = await init({ publicCredentialId, inTest });
        const amount = { subtotalIva: 0, subtotalIva0: amountUsd, iva: 0 };

        const cardInstance = await initCardToken(kushkiInstance, {
          amount,
          currency: "USD",
          // `label`/`placeholder` no se pasan: ya mostramos nuestra propia
          // etiqueta visible sobre cada campo (ver `CampoHosted`); pasar
          // también `label` aquí duplica el texto dentro del iframe.
          fields: {
            cardholderName: { selector: cardholderNameId, hiddenLabel: "Nombre del titular" },
            cardNumber: { selector: cardNumberId, hiddenLabel: "Número de tarjeta" },
            expirationDate: { selector: expirationDateId, hiddenLabel: "Vencimiento" },
            cvv: { selector: cvvId, hiddenLabel: "CVV" },
          },
        });

        if (cancelado) return;
        cardInstanceRef.current = cardInstance;
        setEstado({ paso: "listo" });
      } catch (error) {
        if (cancelado) return;
        console.error("[pagos/kushki] error inicializando el formulario de tarjeta:", error);
        setEstado({
          paso: "error",
          mensaje: "No se pudo cargar el formulario de tarjeta. Intenta de nuevo en un momento.",
        });
      }
    }

    void iniciar();
    return () => {
      cancelado = true;
    };
    // Los ids son estables (useId) y amountUsd no cambia dentro de un mismo
    // intento de pago — no hace falta reinicializar el SDK por eso.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cardInstance = cardInstanceRef.current;
    if (!cardInstance) return;

    setEstado({ paso: "procesando" });
    try {
      const { token } = await cardInstance.requestToken();
      const resultado = await createKushkiCharge({
        token,
        amountCents: Math.round(amountUsd * 100),
        reservaId,
      });

      if (resultado.approved) {
        setEstado({ paso: "aprobado", ticketNumber: resultado.ticketNumber });
      } else {
        setEstado({
          paso: "rechazado",
          mensaje: resultado.responseText ?? "El pago fue rechazado. Intenta con otra tarjeta.",
        });
      }
    } catch (error) {
      const mensaje =
        error && typeof error === "object" && "message" in error
          ? String((error as { message: unknown }).message)
          : "Ocurrió un error al procesar el pago.";
      setEstado({ paso: "error", mensaje });
    }
  }

  // Deshabilitado mientras el SDK carga, mientras se procesa el cobro, y
  // tras un pago aprobado (evita reenviar un cargo duplicado por accidente).
  // Tras un rechazo o error sí puede reintentar.
  const botonDeshabilitado =
    estado.paso === "cargando-sdk" || estado.paso === "procesando" || estado.paso === "aprobado";

  return (
    <form onSubmit={handleSubmit} className={cn("flex flex-col gap-6", className)}>
      <div className="space-y-4">
        <CampoHosted label="Nombre del titular" containerId={cardholderNameId} />
        <CampoHosted label="Número de tarjeta" containerId={cardNumberId} />
        <div className="grid grid-cols-2 gap-4">
          <CampoHosted label="Vencimiento (MM/AA)" containerId={expirationDateId} />
          <CampoHosted label="CVV" containerId={cvvId} />
        </div>
      </div>

      <Dialog open={estado.paso === "aprobado" || estado.paso === "rechazado" || estado.paso === "error"} onOpenChange={(open) => {
        if (!open && estado.paso !== "aprobado") {
          setEstado({ paso: "listo" }); // Permitir reintentar si lo cierran
        }
      }}>
        <DialogPopup showClose={estado.paso !== "aprobado"} className="text-center sm:max-w-md">
          {estado.paso === "aprobado" && (
            <>
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 mb-4">
                <svg className="h-6 w-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              </div>
              <DialogTitle className="text-xl">¡Pago Exitoso!</DialogTitle>
              <DialogDescription className="mt-2 text-base">
                Tu reserva ha sido confirmada. {estado.ticketNumber ? `Ticket de transacción: ${estado.ticketNumber}` : ""}
              </DialogDescription>
              <div className="mt-6">
                <Button className="w-full" onClick={() => router.push("/experiencias")}>
                  Volver a Experiencias
                </Button>
              </div>
            </>
          )}

          {(estado.paso === "rechazado" || estado.paso === "error") && (
            <>
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 mb-4">
                <svg className="h-6 w-6 text-destructive" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <DialogTitle className="text-xl">Pago no realizado</DialogTitle>
              <DialogDescription className="mt-2 text-base">
                {estado.paso === "rechazado" ? estado.mensaje : estado.mensaje}
              </DialogDescription>
              <div className="mt-6 flex flex-col gap-3">
                <Button className="w-full" variant="outline" onClick={() => setEstado({ paso: "listo" })}>
                  Intentar con otra tarjeta
                </Button>
                <Button className="w-full" variant="ghost" onClick={() => router.push("/experiencias")}>
                  Salir y regresar
                </Button>
              </div>
            </>
          )}
        </DialogPopup>
      </Dialog>

      <Button 
        type="submit" 
        disabled={botonDeshabilitado}
        className={cn(
          "w-full h-12 text-base font-semibold shadow-md transition-all rounded-xl",
          estado.paso === "aprobado" && "bg-emerald-600 hover:bg-emerald-600 text-white"
        )}
      >
        {estado.paso === "cargando-sdk" && (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            Iniciando pago seguro...
          </span>
        )}
        {estado.paso === "listo" && `Pagar $${amountUsd.toFixed(2)}`}
        {estado.paso === "procesando" && (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            Procesando...
          </span>
        )}
        {estado.paso === "aprobado" && (
          <span className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            Pago Exitoso
          </span>
        )}
        {(estado.paso === "rechazado" || estado.paso === "error") && "Reintentar Pago"}
      </Button>
    </form>
  );
}

function CampoHosted({ label, containerId }: { label: string; containerId: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
      <span>{label}</span>
      {/* Este div lo llena Kushki con un iframe (Hosted Fields) — no
          renderizamos nosotros el input real. */}
      <div
        id={containerId}
        className="h-11 overflow-hidden rounded-xl border border-border bg-muted/30 focus-within:bg-background focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/10 transition-all px-3 [&_iframe]:!h-full [&_iframe]:!w-full [&_iframe]:!bg-transparent"
      />
    </label>
  );
}
