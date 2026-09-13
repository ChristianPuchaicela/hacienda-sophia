export interface ReservaEmailData {
    id: string;
    clienteNombre: string;
    clienteEmail: string;
    fecha: Date;
    personas: number;
    montoCentavos: number;
}
export declare class ConfirmacionEmailService {
    private readonly logger;
    private transporterPromise;
    private get remitente();
    enviarConfirmacion(reserva: ReservaEmailData): Promise<void>;
    private urlMiReserva;
    notificarRechazo(reserva: Pick<ReservaEmailData, 'id' | 'clienteNombre' | 'clienteEmail'>, motivo: string): Promise<void>;
    notificarGestorNuevoComprobante(reservaId: string): Promise<void>;
    private enviar;
    private obtenerTransporter;
    private crearTransporter;
}
