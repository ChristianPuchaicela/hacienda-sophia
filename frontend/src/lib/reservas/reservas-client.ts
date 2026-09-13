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
