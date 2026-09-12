// @spec-anchor: pagos/kushki
"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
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
    <form onSubmit={handleSubmit} className={cn("flex flex-col gap-4", className)}>
      <CampoHosted label="Nombre del titular" containerId={cardholderNameId} />
      <CampoHosted label="Número de tarjeta" containerId={cardNumberId} />
      <div className="grid grid-cols-2 gap-4">
        <CampoHosted label="Vencimiento (MM/AA)" containerId={expirationDateId} />
        <CampoHosted label="CVV" containerId={cvvId} />
      </div>

      {estado.paso === "rechazado" && (
        <p className="text-sm text-destructive" role="alert">
          {estado.mensaje}
        </p>
      )}
      {estado.paso === "error" && (
        <p className="text-sm text-destructive" role="alert">
          {estado.mensaje}
        </p>
      )}
      {estado.paso === "aprobado" && (
        <p className="text-sm text-emerald-600" role="status">
          Pago aprobado{estado.ticketNumber ? ` — ticket ${estado.ticketNumber}` : ""}.
        </p>
      )}

      <Button type="submit" disabled={botonDeshabilitado}>
        {estado.paso === "cargando-sdk" && "Cargando formulario…"}
        {estado.paso === "listo" && `Pagar $${amountUsd.toFixed(2)}`}
        {estado.paso === "procesando" && "Procesando…"}
        {estado.paso === "aprobado" && "Pago realizado"}
        {(estado.paso === "rechazado" || estado.paso === "error") && "Reintentar"}
      </Button>
    </form>
  );
}

function CampoHosted({ label, containerId }: { label: string; containerId: string }) {
  return (
    <label className="flex flex-col gap-1 text-sm text-foreground">
      <span>{label}</span>
      {/* Este div lo llena Kushki con un iframe (Hosted Fields) — no
          renderizamos nosotros el input real. */}
      <div
        id={containerId}
        className="h-9 overflow-hidden rounded-lg border border-border bg-background px-2.5 [&_iframe]:!h-full [&_iframe]:!w-full"
      />
    </label>
  );
}
