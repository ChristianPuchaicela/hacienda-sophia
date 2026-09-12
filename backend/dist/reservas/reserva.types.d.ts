export type ReservaEstado = "INICIADA" | "PENDIENTE_PAGO" | "PENDIENTE_VERIFICACION" | "CONFIRMADA" | "RECHAZADA" | "CANCELADA_CLIENTE" | "CANCELADA_HACIENDA" | "REEMBOLSO_PENDIENTE" | "REEMBOLSADA" | "COMPLETADA" | "EXPIRADA" | "NO_SHOW";
export declare const RESERVA_ESTADOS_FINALES: ReadonlySet<ReservaEstado>;
export type ReservaEvento = "SELECCIONAR_PAGO_KUSHKI" | "SELECCIONAR_TRANSFERENCIA" | "PAGO_APROBADO" | "PAGO_RECHAZADO" | "COMPROBANTE_SUBIDO" | "COMPROBANTE_VERIFICADO" | "COMPROBANTE_RECHAZADO" | "TIEMPO_EXPIRADO" | "CLIENTE_CANCELA" | "HACIENDA_CANCELA" | "CLIENTE_NO_SHOW" | "FECHA_EXPERIENCIA_ALCANZADA" | "REEMBOLSO_PROCESADO";
export interface ReservaContext {
    metodoPago: "kushki" | "transferencia" | null;
    horasHastaExperiencia: number;
    asistenciaRegistrada?: boolean;
    umbralReembolsoParcialHoras?: number;
}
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
