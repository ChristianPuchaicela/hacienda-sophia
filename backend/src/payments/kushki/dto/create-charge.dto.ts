// @spec-anchor: pagos/kushki

/**
 * Payload que el frontend envía tras tokenizar la tarjeta con el widget de
 * Kushki (PAG-001). El servidor nunca recibe datos crudos de tarjeta, solo
 * el token generado por el SDK de Kushki en el navegador.
 */
export interface CreateChargeDto {
  /** Token de tarjeta generado por el widget/SDK de Kushki. */
  token: string;
  /** Monto en centavos de USD (evita errores de punto flotante). */
  amountCents: number;
  /** Reserva asociada al cobro, para enlazar el resultado a la FSM. */
  reservaId: string;
}

export function isCreateChargeDto(body: unknown): body is CreateChargeDto {
  if (typeof body !== 'object' || body === null) return false;
  const b = body as Record<string, unknown>;
  return (
    typeof b.token === 'string' &&
    b.token.length > 0 &&
    typeof b.amountCents === 'number' &&
    Number.isInteger(b.amountCents) &&
    b.amountCents > 0 &&
    typeof b.reservaId === 'string' &&
    b.reservaId.length > 0
  );
}
