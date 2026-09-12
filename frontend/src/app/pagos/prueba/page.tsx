// @spec-anchor: pagos/kushki
//
// Página de prueba manual para el sandbox de Kushki (PAG-001/PAG-002),
// mientras `funcionales/motor-reservas` (draft) todavía no tiene una
// reserva real con la que enlazar el cobro — ver
// specs/04-pagos-y-reservas/kushki.md. No es la página de reserva final;
// es un harness para probar la pasarela de pagos hoy mismo con las
// tarjetas de prueba de Kushki. Quitar cuando exista `.../reservar/`.

import { KushkiCardForm } from "@/components/pagos/kushki-card-form";

const MONTO_DE_PRUEBA_USD = 10;

export default function PruebaPagoKushkiPage() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 px-6 py-16">
      <div className="flex flex-col gap-2">
        <h1 className="text-xl font-semibold text-foreground">
          Prueba de pago — sandbox Kushki
        </h1>
        <p className="text-sm text-muted-foreground">
          Esta página no es parte del sitio público; sirve para validar la
          integración con Kushki en ambiente de pruebas (UAT) mientras la
          reserva real todavía no existe.
        </p>
      </div>

      <KushkiCardForm amountUsd={MONTO_DE_PRUEBA_USD} reservaId="prueba-manual" />

      <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">Tarjetas de prueba (Ecuador / USD)</p>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
          <dt className="font-medium">Aprobada</dt>
          <dd>5451 9515 7492 5480 — CVV 123 — Venc. 05/28</dd>
          <dt className="font-medium">Rechazada</dt>
          <dd>4574 4412 1519 0335 — CVV 121 — Venc. 08/28</dd>
        </dl>
      </div>
    </main>
  );
}
