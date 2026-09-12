// @spec-anchor: pagos/kushki
//
// Config pública de Kushki y llamada al Backend API para crear el cargo
// (PAG-002). Solo usa NEXT_PUBLIC_* — nada aquí es secreto: el token de
// tarjeta se obtiene en el navegador con el SDK de Kushki (ver
// kushki-card-form.tsx) y este archivo únicamente lo reenvía al backend.

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:4000";

/** `Public-Merchant-Id` de Kushki que consume el SDK en el navegador. Sin
 * esta variable no es posible renderizar el formulario de tarjeta. */
export function kushkiPublicConfig(): { publicCredentialId: string; inTest: boolean } {
  const publicCredentialId = process.env.NEXT_PUBLIC_KUSHKI_PUBLIC_MERCHANT_ID ?? "";
  const inTest = (process.env.NEXT_PUBLIC_KUSHKI_ENV ?? "uat") !== "production";
  return { publicCredentialId, inTest };
}

export interface KushkiChargeResponse {
  approved: boolean;
  ticketNumber?: string;
  responseCode?: string;
  responseText?: string;
}

/**
 * PAG-002 — Envía el token (ya generado por el SDK de Kushki en el
 * navegador) al Backend API, que es quien realmente crea el cargo.
 */
export async function createKushkiCharge(payload: {
  token: string;
  amountCents: number;
  reservaId: string;
}): Promise<KushkiChargeResponse> {
  const res = await fetch(`${BACKEND_URL}/payments/kushki/charge`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`El Backend API respondió ${res.status} al crear el cargo.`);
  }

  return (await res.json()) as KushkiChargeResponse;
}
