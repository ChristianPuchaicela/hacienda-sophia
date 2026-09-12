// @spec-anchor: pagos/fsm-reserva

/**
 * Estados de la FSM de reservas. `CANCELADA_HACIENDA` está declarado en el
 * spec (specs/04-pagos-y-reservas/fsm-reserva.md) como estado final pero
 * ninguna fila de la tabla de transiciones lo produce todavía — hoy
 * `HACIENDA_CANCELA` siempre desemboca en `REEMBOLSO_PENDIENTE`. Se deja el
 * literal para no romper el tipo el día que el spec defina esa transición
 * (p. ej. una cancelación de Hacienda sin pago que reembolsar).
 */
export type ReservaEstado =
  | "INICIADA"
  | "PENDIENTE_PAGO"
  | "PENDIENTE_VERIFICACION"
  | "CONFIRMADA"
  | "RECHAZADA"
  | "CANCELADA_CLIENTE"
  | "CANCELADA_HACIENDA"
  | "REEMBOLSO_PENDIENTE"
  | "REEMBOLSADA"
  | "COMPLETADA"
  | "EXPIRADA"
  | "NO_SHOW";

export const RESERVA_ESTADOS_FINALES: ReadonlySet<ReservaEstado> = new Set([
  "CANCELADA_CLIENTE",
  "CANCELADA_HACIENDA",
  "REEMBOLSADA",
  "COMPLETADA",
  "EXPIRADA",
  "NO_SHOW",
]);

export type ReservaEvento =
  | "SELECCIONAR_PAGO_KUSHKI"
  | "SELECCIONAR_TRANSFERENCIA"
  | "PAGO_APROBADO"
  | "PAGO_RECHAZADO"
  | "COMPROBANTE_SUBIDO"
  | "COMPROBANTE_VERIFICADO"
  | "COMPROBANTE_RECHAZADO"
  | "TIEMPO_EXPIRADO"
  | "CLIENTE_CANCELA"
  | "HACIENDA_CANCELA"
  | "CLIENTE_NO_SHOW"
  | "FECHA_EXPERIENCIA_ALCANZADA"
  | "REEMBOLSO_PROCESADO";

/**
 * Datos que las guardias necesitan para decidir a qué estado ir. No es el
 * modelo de datos de la Reserva (eso es `funcionales/motor-reservas`,
 * todavía sin implementar) — es solo lo que esta FSM pura necesita leer.
 */
export interface ReservaContext {
  metodoPago: "kushki" | "transferencia" | null;
  /** Negativo si la fecha de la experiencia ya pasó. */
  horasHastaExperiencia: number;
  /** Solo relevante para CLIENTE_NO_SHOW / FECHA_EXPERIENCIA_ALCANZADA. */
  asistenciaRegistrada?: boolean;
  /**
   * pagos/cancelacion-y-reembolsos (POL-002) — a partir de cuántas horas
   * de anticipación una cancelación todavía da algún reembolso (por
   * debajo, POL-003: sin reembolso). Viene de
   * `PoliticaCancelacion.plazos_horas.reembolso_parcial_horas` en Strapi
   * — el criterio de aceptación exige leerlo en tiempo de ejecución, no
   * hardcodearlo. Por defecto 24 (mismo valor que trae Strapi) para no
   * romper llamadas existentes que no lo pasan.
   */
  umbralReembolsoParcialHoras?: number;
}

/**
 * Efectos secundarios de cada transición (envíos, notificaciones,
 * liberar cupo, etc.). Sus implementaciones reales viven en los specs de
 * los que depende esta FSM (`funcionales/motor-reservas`, `pagos/kushki`,
 * `pagos/transferencia-bancaria`, `pagos/cancelacion-y-reembolsos`), casi
 * ninguno con código todavía — por eso `efectosPorDefecto` (en
 * reserva.fsm.ts) son stubs que solo loguean. Un futuro `ReservasService`
 * inyecta las implementaciones reales pasándolas a `transicionar`.
 *
 * Cada método puede devolver `void` o `Promise<void>` — `funcionales/motor-reservas`
 * ya inyecta implementaciones reales asíncronas (envío de email vía
 * `ConfirmacionEmailService`, ver reservas.service.ts). `transicionar` no
 * espera la promesa (el cambio de estado es síncrono); solo la deja correr
 * y loguea si rechaza — ver reserva.fsm.ts.
 */
export interface EfectosReserva {
  mostrarDatosBancarios(ctx: ReservaContext): void | Promise<void>;
  enviarConfirmacion(ctx: ReservaContext): void | Promise<void>;
  liberarCupo(ctx: ReservaContext): void | Promise<void>;
  notificarGestorReservas(ctx: ReservaContext): void | Promise<void>;
  notificarClienteRechazo(ctx: ReservaContext): void | Promise<void>;
  alertarVerificacionExpirada(ctx: ReservaContext): void | Promise<void>;
  calcularReembolsoParcial(ctx: ReservaContext): void | Promise<void>;
  reembolsoTotalOReprogramacion(ctx: ReservaContext): void | Promise<void>;
  cerrarCicloDeVida(ctx: ReservaContext): void | Promise<void>;
  ejecutarReembolso(ctx: ReservaContext): void | Promise<void>;
}

export interface Transicion {
  destino: ReservaEstado;
  guard?: (ctx: ReservaContext) => boolean;
  efecto?: (ctx: ReservaContext, efectos: EfectosReserva) => void | Promise<void>;
}
