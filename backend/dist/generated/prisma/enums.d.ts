export declare const ReservaEstado: {
    readonly INICIADA: "INICIADA";
    readonly PENDIENTE_PAGO: "PENDIENTE_PAGO";
    readonly PENDIENTE_VERIFICACION: "PENDIENTE_VERIFICACION";
    readonly CONFIRMADA: "CONFIRMADA";
    readonly RECHAZADA: "RECHAZADA";
    readonly CANCELADA_CLIENTE: "CANCELADA_CLIENTE";
    readonly CANCELADA_HACIENDA: "CANCELADA_HACIENDA";
    readonly REEMBOLSO_PENDIENTE: "REEMBOLSO_PENDIENTE";
    readonly REEMBOLSADA: "REEMBOLSADA";
    readonly COMPLETADA: "COMPLETADA";
    readonly EXPIRADA: "EXPIRADA";
    readonly NO_SHOW: "NO_SHOW";
};
export type ReservaEstado = (typeof ReservaEstado)[keyof typeof ReservaEstado];
export declare const MetodoPago: {
    readonly KUSHKI: "KUSHKI";
    readonly TRANSFERENCIA: "TRANSFERENCIA";
};
export type MetodoPago = (typeof MetodoPago)[keyof typeof MetodoPago];
export declare const RolUsuario: {
    readonly SUPER_ADMIN: "SUPER_ADMIN";
    readonly GESTOR_RESERVAS: "GESTOR_RESERVAS";
};
export type RolUsuario = (typeof RolUsuario)[keyof typeof RolUsuario];
export declare const MotivoCancelacion: {
    readonly CLIENTE_CANCELA: "CLIENTE_CANCELA";
    readonly HACIENDA_CANCELA: "HACIENDA_CANCELA";
};
export type MotivoCancelacion = (typeof MotivoCancelacion)[keyof typeof MotivoCancelacion];
