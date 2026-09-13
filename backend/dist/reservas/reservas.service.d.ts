import { StrapiService } from '../cms/strapi.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CrearReservaDto } from './dto/crear-reserva.dto.js';
import { ConfirmacionEmailService } from './email/confirmacion-email.service.js';
import { transicionar } from './reserva.fsm.js';
import type { ReservaContext } from './reserva.types.js';
import type { ReservaModel as Reserva } from '../generated/prisma/models.js';
export interface DisponibilidadResultado {
    disponible: boolean;
    cuposRestantes: number;
}
export declare class ReservasService {
    private readonly prisma;
    private readonly strapi;
    private readonly confirmacionEmail;
    constructor(prisma: PrismaService, strapi: StrapiService, confirmacionEmail: ConfirmacionEmailService);
    verificarDisponibilidad(params: {
        experienciaId?: string;
        eventoId?: string;
        fecha: Date;
        personas: number;
    }): Promise<DisponibilidadResultado>;
    crear(dto: CrearReservaDto): Promise<Reserva>;
    obtenerPorId(id: string): Promise<Reserva>;
    listar(): Promise<Reserva[]>;
    marcarPagoAprobado(id: string, kushkiTicketNumber?: string): Promise<Reserva>;
    marcarPagoRechazado(id: string): Promise<Reserva>;
    marcarComprobanteSubido(id: string, comprobanteArchivo: string): Promise<Reserva>;
    verificarComprobante(id: string, aprobado: boolean): Promise<Reserva>;
    expirarReservasVencidas(): Promise<void>;
    private obtenerCmsOFallar;
    private calcularDisponibilidad;
    private obtenerOFallar;
    aplicarTransicion(reserva: Reserva, evento: Parameters<typeof transicionar>[1], datosAdicionales: Partial<Pick<Reserva, 'metodoPago' | 'kushkiTicketNumber' | 'comprobanteArchivo' | 'motivoCancelacion' | 'porcentajeReembolso'>>, ctxOverrides?: Partial<ReservaContext>): Promise<Reserva>;
    private construirContexto;
    private construirEfectos;
}
