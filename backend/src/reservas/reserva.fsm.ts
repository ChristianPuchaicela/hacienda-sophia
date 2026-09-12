// @spec-anchor: pagos/fsm-reserva
import type {
  EfectosReserva,
  ReservaContext,
  ReservaEstado,
  ReservaEvento,
  Transicion,
} from "./reserva.types.js";

/**
 * FSM de reservas (specs/04-pagos-y-reservas/fsm-reserva.md). Este archivo
 * es el **único** lugar del código donde se decide a qué estado pasa una
 * reserva — ningún controlador o servicio debe mutar `estado` directamente
 * (criterio de aceptación del spec).
 *
 * Es un módulo puro, sin dependencias de NestJS ni de persistencia: recibe
 * el estado actual y devuelve el siguiente. Quien lo use (el futuro
 * `ReservasService` de `funcionales/motor-reservas`, todavía sin
 * implementar) es responsable de leer/guardar el estado real.
 */

/** Stubs por defecto: solo dejan constancia de que el efecto se disparó.
 * Se reemplazan pasando un segundo objeto a `transicionar` (ver tests) —
 * las implementaciones reales dependen de specs que no existen todavía
 * (envío de email de RF-008, datos bancarios de PAG-005, cálculo de
 * reembolso de POL-001/002, etc.). */
export const efectosPorDefecto: EfectosReserva = {
  mostrarDatosBancarios: () =>
    console.info("[pagos/fsm-reserva] TODO pagos/transferencia-bancaria: mostrar datos bancarios"),
  enviarConfirmacion: () =>
    console.info("[pagos/fsm-reserva] TODO funcionales/motor-reservas (RF-008): enviar confirmación"),
  liberarCupo: () =>
    console.info("[pagos/fsm-reserva] TODO funcionales/motor-reservas: liberar cupo"),
  notificarGestorReservas: () =>
    console.info("[pagos/fsm-reserva] TODO pagos/transferencia-bancaria: notificar al Gestor de Reservas"),
  notificarClienteRechazo: () =>
    console.info("[pagos/fsm-reserva] TODO funcionales/motor-reservas: notificar rechazo al cliente"),
  alertarVerificacionExpirada: () =>
    console.info("[pagos/fsm-reserva] TODO pagos/transferencia-bancaria (PAG-008): alertar verificación expirada"),
  calcularReembolsoParcial: () =>
    console.info("[pagos/fsm-reserva] TODO pagos/cancelacion-y-reembolsos (POL-001/002): calcular % de reembolso"),
  reembolsoTotalOReprogramacion: () =>
    console.info("[pagos/fsm-reserva] TODO pagos/cancelacion-y-reembolsos (POL-005): reembolso 100% u oferta de reprogramación"),
  cerrarCicloDeVida: () =>
    console.info("[pagos/fsm-reserva] TODO funcionales/motor-reservas: cierre del ciclo de vida de la reserva"),
  ejecutarReembolso: () =>
    console.info("[pagos/fsm-reserva] TODO pagos/cancelacion-y-reembolsos (POL-006/007): ejecutar reembolso"),
};

const METODO_KUSHKI = (ctx: ReservaContext) => ctx.metodoPago === "kushki";
const METODO_TRANSFERENCIA = (ctx: ReservaContext) => ctx.metodoPago === "transferencia";

/**
 * `transiciones[estado][evento]` normalmente es una única `Transicion`.
 * Un solo par (estado, evento) puede llevar a *distintos* destinos según
 * el contexto — la tabla del spec lo modela con dos filas para
 * `CONFIRMADA + CLIENTE_CANCELA` (≥24h vs <24h) — por eso también admite
 * un arreglo: se evalúa en orden y gana la primera cuya `guard` pase (o
 * que no tenga guard). El spec no define esta ambigüedad explícitamente
 * en su esqueleto de referencia; esta es la resolución elegida acá.
 */
const transiciones: Record<ReservaEstado, Partial<Record<ReservaEvento, Transicion | Transicion[]>>> = {
  INICIADA: {
    SELECCIONAR_PAGO_KUSHKI: { destino: "PENDIENTE_PAGO" },
    SELECCIONAR_TRANSFERENCIA: {
      destino: "PENDIENTE_PAGO",
      efecto: (ctx, ef) => ef.mostrarDatosBancarios(ctx),
    },
  },
  PENDIENTE_PAGO: {
    PAGO_APROBADO: {
      destino: "CONFIRMADA",
      guard: METODO_KUSHKI,
      efecto: (ctx, ef) => ef.enviarConfirmacion(ctx),
    },
    PAGO_RECHAZADO: { destino: "RECHAZADA", guard: METODO_KUSHKI },
    COMPROBANTE_SUBIDO: {
      destino: "PENDIENTE_VERIFICACION",
      guard: METODO_TRANSFERENCIA,
      efecto: (ctx, ef) => ef.notificarGestorReservas(ctx),
    },
    // Sin guardia acá: el job que dispara este evento ya filtró las
    // reservas con >48h sin acción (ver PAG-008 / criterio del spec).
    TIEMPO_EXPIRADO: { destino: "EXPIRADA", efecto: (ctx, ef) => ef.liberarCupo(ctx) },
    // POL-004 (pagos/cancelacion-y-reembolsos): cancelable sin cargo en
    // cualquier momento porque todavía no hay pago confirmado. Añadido al
    // implementar ese spec — la tabla original de fsm-reserva.md no traía
    // una fila para CLIENTE_CANCELA desde este estado (solo desde
    // CONFIRMADA); ver nota de implementación.
    CLIENTE_CANCELA: { destino: "CANCELADA_CLIENTE" },
  },
  PENDIENTE_VERIFICACION: {
    COMPROBANTE_VERIFICADO: {
      destino: "CONFIRMADA",
      efecto: (ctx, ef) => ef.enviarConfirmacion(ctx),
    },
    COMPROBANTE_RECHAZADO: {
      destino: "RECHAZADA",
      efecto: (ctx, ef) => ef.notificarClienteRechazo(ctx),
    },
    TIEMPO_EXPIRADO: {
      destino: "EXPIRADA",
      efecto: (ctx, ef) => {
        ef.alertarVerificacionExpirada(ctx);
        ef.liberarCupo(ctx);
      },
    },
    // POL-004 — mismo caso que en PENDIENTE_PAGO, ver comentario arriba.
    CLIENTE_CANCELA: { destino: "CANCELADA_CLIENTE" },
  },
  RECHAZADA: {
    // Reintento sobre el mismo registro (ver spec) — mismas transiciones
    // que desde INICIADA.
    SELECCIONAR_PAGO_KUSHKI: { destino: "PENDIENTE_PAGO" },
    SELECCIONAR_TRANSFERENCIA: {
      destino: "PENDIENTE_PAGO",
      efecto: (ctx, ef) => ef.mostrarDatosBancarios(ctx),
    },
  },
  CONFIRMADA: {
    CLIENTE_CANCELA: [
      {
        destino: "REEMBOLSO_PENDIENTE",
        // POL-002: el umbral (24h por defecto) viene de
        // PoliticaCancelacion.plazos_horas en Strapi, no hardcodeado —
        // ver ctx.umbralReembolsoParcialHoras.
        guard: (ctx) => ctx.horasHastaExperiencia >= (ctx.umbralReembolsoParcialHoras ?? 24),
        efecto: (ctx, ef) => ef.calcularReembolsoParcial(ctx),
      },
      {
        // Sin guard: es el fallback para <24h (POL-003, sin reembolso).
        destino: "CANCELADA_CLIENTE",
      },
    ],
    HACIENDA_CANCELA: {
      destino: "REEMBOLSO_PENDIENTE",
      efecto: (ctx, ef) => ef.reembolsoTotalOReprogramacion(ctx),
    },
    CLIENTE_NO_SHOW: {
      destino: "NO_SHOW",
      guard: (ctx) => ctx.horasHastaExperiencia <= 0 && ctx.asistenciaRegistrada !== true,
    },
    FECHA_EXPERIENCIA_ALCANZADA: {
      destino: "COMPLETADA",
      guard: (ctx) => ctx.asistenciaRegistrada === true,
      efecto: (ctx, ef) => ef.cerrarCicloDeVida(ctx),
    },
  },
  REEMBOLSO_PENDIENTE: {
    REEMBOLSO_PROCESADO: {
      destino: "REEMBOLSADA",
      efecto: (ctx, ef) => ef.ejecutarReembolso(ctx),
    },
  },
  // Estados finales: ninguna transición sale de ellos.
  CANCELADA_CLIENTE: {},
  CANCELADA_HACIENDA: {},
  REEMBOLSADA: {},
  COMPLETADA: {},
  EXPIRADA: {},
  NO_SHOW: {},
};

function resolverTransicion(
  estado: ReservaEstado,
  evento: ReservaEvento,
  ctx: ReservaContext,
): Transicion {
  const candidato = transiciones[estado]?.[evento];
  if (!candidato) {
    throw new Error(`Transición inválida: ${estado} + ${evento}`);
  }

  const opciones = Array.isArray(candidato) ? candidato : [candidato];
  const elegida = opciones.find((t) => !t.guard || t.guard(ctx));
  if (!elegida) {
    throw new Error(`Guardia no satisfecha para la transición: ${estado} + ${evento}`);
  }
  return elegida;
}

/**
 * Calcula el siguiente estado y dispara el efecto secundario de la
 * transición (si tiene). Lanza si la transición no existe en la tabla o
 * si ninguna guardia aplicable se cumple — nunca falla en silencio
 * (criterio de aceptación del spec).
 *
 * @param efectos - Implementaciones reales de los efectos secundarios.
 *   Por defecto usa `efectosPorDefecto` (solo loguean) porque las specs
 *   de las que dependen (motor-reservas, transferencia-bancaria,
 *   cancelacion-y-reembolsos) todavía no tienen código — un futuro
 *   `ReservasService` pasa acá las implementaciones reales.
 */
export function transicionar(
  estado: ReservaEstado,
  evento: ReservaEvento,
  ctx: ReservaContext,
  efectos: EfectosReserva = efectosPorDefecto,
): ReservaEstado {
  const transicion = resolverTransicion(estado, evento, ctx);
  const resultado = transicion.efecto?.(ctx, efectos);
  // El efecto puede ser async (ver EfectosReserva); no se espera acá —
  // el cambio de estado es síncrono — pero si rechaza, se loguea en vez
  // de perderse como una rejection sin manejar.
  if (resultado instanceof Promise) {
    resultado.catch((error: unknown) => {
      console.error(`[pagos/fsm-reserva] efecto de ${estado} + ${evento} falló:`, error);
    });
  }
  return transicion.destino;
}
