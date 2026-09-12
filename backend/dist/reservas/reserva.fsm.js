export const efectosPorDefecto = {
    mostrarDatosBancarios: () => console.info("[pagos/fsm-reserva] TODO pagos/transferencia-bancaria: mostrar datos bancarios"),
    enviarConfirmacion: () => console.info("[pagos/fsm-reserva] TODO funcionales/motor-reservas (RF-008): enviar confirmación"),
    liberarCupo: () => console.info("[pagos/fsm-reserva] TODO funcionales/motor-reservas: liberar cupo"),
    notificarGestorReservas: () => console.info("[pagos/fsm-reserva] TODO pagos/transferencia-bancaria: notificar al Gestor de Reservas"),
    notificarClienteRechazo: () => console.info("[pagos/fsm-reserva] TODO funcionales/motor-reservas: notificar rechazo al cliente"),
    alertarVerificacionExpirada: () => console.info("[pagos/fsm-reserva] TODO pagos/transferencia-bancaria (PAG-008): alertar verificación expirada"),
    calcularReembolsoParcial: () => console.info("[pagos/fsm-reserva] TODO pagos/cancelacion-y-reembolsos (POL-001/002): calcular % de reembolso"),
    reembolsoTotalOReprogramacion: () => console.info("[pagos/fsm-reserva] TODO pagos/cancelacion-y-reembolsos (POL-005): reembolso 100% u oferta de reprogramación"),
    cerrarCicloDeVida: () => console.info("[pagos/fsm-reserva] TODO funcionales/motor-reservas: cierre del ciclo de vida de la reserva"),
    ejecutarReembolso: () => console.info("[pagos/fsm-reserva] TODO pagos/cancelacion-y-reembolsos (POL-006/007): ejecutar reembolso"),
};
const METODO_KUSHKI = (ctx) => ctx.metodoPago === "kushki";
const METODO_TRANSFERENCIA = (ctx) => ctx.metodoPago === "transferencia";
const transiciones = {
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
        TIEMPO_EXPIRADO: { destino: "EXPIRADA", efecto: (ctx, ef) => ef.liberarCupo(ctx) },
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
        CLIENTE_CANCELA: { destino: "CANCELADA_CLIENTE" },
    },
    RECHAZADA: {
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
                guard: (ctx) => ctx.horasHastaExperiencia >= (ctx.umbralReembolsoParcialHoras ?? 24),
                efecto: (ctx, ef) => ef.calcularReembolsoParcial(ctx),
            },
            {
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
    CANCELADA_CLIENTE: {},
    CANCELADA_HACIENDA: {},
    REEMBOLSADA: {},
    COMPLETADA: {},
    EXPIRADA: {},
    NO_SHOW: {},
};
function resolverTransicion(estado, evento, ctx) {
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
export function transicionar(estado, evento, ctx, efectos = efectosPorDefecto) {
    const transicion = resolverTransicion(estado, evento, ctx);
    const resultado = transicion.efecto?.(ctx, efectos);
    if (resultado instanceof Promise) {
        resultado.catch((error) => {
            console.error(`[pagos/fsm-reserva] efecto de ${estado} + ${evento} falló:`, error);
        });
    }
    return transicion.destino;
}
//# sourceMappingURL=reserva.fsm.js.map