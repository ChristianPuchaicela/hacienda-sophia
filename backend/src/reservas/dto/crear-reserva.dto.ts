// @spec-anchor: funcionales/motor-reservas
// @spec-anchor: no-funcionales/rendimiento-seo-seguridad
//
// Validación (auditoría 2026-09-15): antes sin límite de longitud en
// ninguno de los campos de texto — se agregan los mismos criterios que
// contacto/actions.ts del Frontend (misma clase de dato: nombre/correo/
// teléfono ingresados por un visitante, sin cuenta ni autenticación). El
// SQL injection no es el riesgo real acá (Prisma parametriza todo), pero
// sin tope de longitud cualquiera puede mandar payloads enormes en cada
// campo — esto pone un techo razonable.

// Letras (con acentos/ñ vía \p{L}, requiere el flag "u"), espacios, y los
// signos razonables en un nombre compuesto (apóstrofe, guion, punto de
// inicial) — nada de dígitos ni símbolos.
const NOMBRE_RE = /^[\p{L}\p{M}][\p{L}\p{M}\s'.-]{1,99}$/u;
const NOMBRE_MAX = 100;
const EMAIL_MAX = 254; // límite técnico real de un correo (RFC 5321).
// Solo dígitos — igual que en el formulario de contacto del Frontend.
const TELEFONO_RE = /^[0-9]{7,15}$/;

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
  {
    const nombre = b.clienteNombre.trim();
    if (nombre.length > NOMBRE_MAX) {
      return `clienteNombre no puede superar los ${NOMBRE_MAX} caracteres`;
    }
    if (!NOMBRE_RE.test(nombre)) {
      return 'clienteNombre solo puede tener letras, espacios, apóstrofes y guiones';
    }
  }
  if (typeof b.clienteEmail !== 'string' || !b.clienteEmail.includes('@')) {
    return 'clienteEmail inválido';
  }
  if (b.clienteEmail.length > EMAIL_MAX) {
    return 'clienteEmail es demasiado largo';
  }
  if (b.clienteTelefono !== undefined) {
    if (typeof b.clienteTelefono !== 'string') {
      return 'clienteTelefono inválido';
    }
    if (b.clienteTelefono.trim().length > 0 && !TELEFONO_RE.test(b.clienteTelefono.trim())) {
      return 'clienteTelefono solo puede tener números (7 a 15 dígitos)';
    }
  }
  // Criterio de aceptación de RF-007: sin método de pago no se permite
  // avanzar. Al validarlo acá (campo requerido del DTO), cualquier intento
  // de crear la reserva sin elegirlo se rechaza explícitamente.
  if (b.metodoPago !== 'kushki' && b.metodoPago !== 'transferencia') {
    return 'metodoPago es requerido (kushki o transferencia)';
  }

  return null;
}
