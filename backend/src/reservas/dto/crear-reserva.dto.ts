// @spec-anchor: funcionales/motor-reservas

export interface CrearReservaDto {
  /** `documentId` de Strapi (no el `id` numérico — ver strapi.service.ts). */
  experienciaId?: string;
  eventoId?: string;
  /** ISO 8601. */
  fecha: string;
  personas: number;
  clienteNombre: string;
  clienteEmail: string;
  clienteTelefono?: string;
  metodoPago: 'kushki' | 'transferencia';
  // Sin montoCentavos acá a propósito: el monto se calcula en el servidor
  // (precio de Strapi × personas) — nunca se confía en un monto que
  // mande el cliente, que podría manipularlo antes de pagar.
}

export function validarCrearReservaDto(body: unknown): string | null {
  if (typeof body !== 'object' || body === null) return 'Payload inválido';
  const b = body as Record<string, unknown>;

  const tieneExperiencia = typeof b.experienciaId === 'string' && b.experienciaId.length > 0;
  const tieneEvento = typeof b.eventoId === 'string' && b.eventoId.length > 0;
  if (tieneExperiencia === tieneEvento) {
    return 'Debes indicar exactamente uno: experienciaId o eventoId';
  }
  if (typeof b.fecha !== 'string' || Number.isNaN(Date.parse(b.fecha))) {
    return 'fecha inválida';
  }
  if (typeof b.personas !== 'number' || !Number.isInteger(b.personas) || b.personas <= 0) {
    return 'personas debe ser un entero positivo';
  }
  if (typeof b.clienteNombre !== 'string' || b.clienteNombre.trim().length === 0) {
    return 'clienteNombre es requerido';
  }
  if (typeof b.clienteEmail !== 'string' || !b.clienteEmail.includes('@')) {
    return 'clienteEmail inválido';
  }
  if (b.clienteTelefono !== undefined && typeof b.clienteTelefono !== 'string') {
    return 'clienteTelefono inválido';
  }
  // Criterio de aceptación de RF-007: sin método de pago no se permite
  // avanzar. Al validarlo acá (campo requerido del DTO), cualquier intento
  // de crear la reserva sin elegirlo se rechaza explícitamente.
  if (b.metodoPago !== 'kushki' && b.metodoPago !== 'transferencia') {
    return 'metodoPago es requerido (kushki o transferencia)';
  }

  return null;
}
