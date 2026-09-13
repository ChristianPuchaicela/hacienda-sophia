import { StrapiService } from '../cms/strapi.service.js';
import { KushkiService } from '../payments/kushki/kushki.service.js';
import { ReservasService } from './reservas.service.js';
import type { ReservaModel as Reserva } from '../generated/prisma/models.js';
export declare class CancelacionService {
    private readonly reservasService;
    private readonly strapi;
    private readonly kushki;
    private readonly logger;
    constructor(reservasService: ReservasService, strapi: StrapiService, kushki: KushkiService);
    cancelarPorCliente(reservaId: string, clienteEmail: string): Promise<Reserva>;
    cancelarPorHacienda(reservaId: string): Promise<Reserva>;
    procesarReembolso(reservaId: string): Promise<Reserva>;
    private calcularPorcentajeReembolso;
    private obtenerPoliticaOFallback;
}
