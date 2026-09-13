// @spec-anchor: funcionales/motor-reservas
//
// Cliente del Backend API para el motor de reservas (RF-007). Mismo
// patrón que frontend/src/lib/pagos/kushki-client.ts: solo NEXT_PUBLIC_*,
// se llama directo desde el navegador (Client Component).

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:4000";

export interface DisponibilidadResultado {
  disponible: boolean;
  cuposRestantes: number;
}

/** RF-007 — verificación de disponibilidad en tiempo real, sin crear nada. */
export async function verificarDisponibilidad(params: {
  experienciaId: string;
  fecha: string;
  personas: number;
}): Promise<DisponibilidadResultado> {
  const query = new URLSearchParams({
    experienciaId: params.experienciaId,
    fecha: params.fecha,
    personas: String(params.personas),
  });
  const res = await fetch(`${BACKEND_URL}/reservas/disponibilidad?${query}`);
  const body = await res.json();
  if (!res.ok) throw new Error(body.message ?? `Error ${res.status} al verificar disponibilidad`);
  return body as DisponibilidadResultado;
}

export interface CrearReservaInput {
  experienciaId: string;
  /** ISO 8601. */
  fecha: string;
  personas: number;
  clienteNombre: string;
  clienteEmail: string;
  clienteTelefono?: string;
  metodoPago: "kushki" | "transferencia";
}

export interface Reserva {
  id: string;
  experienciaId: string | null;
  eventoId: string | null;
  fecha: string;
  personas: number;
  clienteNombre: string;
  clienteEmail: string;
  clienteTelefono: string | null;
  estado: string;
  metodoPago: "KUSHKI" | "TRANSFERENCIA" | null;
  /** Centavos de USD — dividir /100 para mostrarlo. */
  montoCentavos: number;
  motivoCancelacion: "CLIENTE_CANCELA" | "HACIENDA_CANCELA" | null;
  /** 0-100, null hasta que se cancele. */
  porcentajeReembolso: number | null;
}

/**
 * RF-007 — crea la reserva ya con el método de pago elegido (el Backend
 * calcula el monto desde el precio real de la Experiencia en Strapi, no
 * confía en ningún monto del cliente).
 */
export async function crearReserva(input: CrearReservaInput): Promise<Reserva> {
  const res = await fetch(`${BACKEND_URL}/reservas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.message ?? `Error ${res.status} al crear la reserva`);
  return body as Reserva;
}

/**
 * "Mi reserva" — sin cuentas de usuario en el proyecto todavía, el
 * correo es la única verificación de que quien consulta es realmente el
 * cliente (ver `GET /reservas/:id/buscar` en el Backend). No es
 * autenticación real, pero evita mostrar/cancelar una reserva ajena solo
 * por conocer o adivinar el id.
 */
export async function buscarReserva(reservaId: string, clienteEmail: string): Promise<Reserva> {
  const query = new URLSearchParams({ clienteEmail });
  const res = await fetch(`${BACKEND_URL}/reservas/${encodeURIComponent(reservaId)}/buscar?${query}`);
  const body = await res.json();
  if (!res.ok) throw new Error(body.message ?? `Error ${res.status} al buscar la reserva`);
  return body as Reserva;
}

/** POL-001..004 — cancela la reserva a pedido del cliente. El Backend
 * calcula el % de reembolso según la antelación y la política vigente. */
export async function cancelarReserva(reservaId: string, clienteEmail: string): Promise<Reserva> {
  const res = await fetch(`${BACKEND_URL}/reservas/${encodeURIComponent(reservaId)}/cancelar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ motivo: "cliente", clienteEmail }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.message ?? `Error ${res.status} al cancelar la reserva`);
  return body as Reserva;
}
