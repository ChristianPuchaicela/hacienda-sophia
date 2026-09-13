var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var CancelacionService_1;
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { StrapiService } from '../cms/strapi.service.js';
import { KushkiService } from '../payments/kushki/kushki.service.js';
import { ReservasService } from './reservas.service.js';
let CancelacionService = CancelacionService_1 = class CancelacionService {
    reservasService;
    strapi;
    kushki;
    logger = new Logger(CancelacionService_1.name);
    constructor(reservasService, strapi, kushki) {
        this.reservasService = reservasService;
        this.strapi = strapi;
        this.kushki = kushki;
    }
    async cancelarPorCliente(reservaId, clienteEmail) {
        const reserva = await this.reservasService.obtenerPorId(reservaId);
        if (reserva.clienteEmail.toLowerCase() !== clienteEmail.toLowerCase()) {
            throw new BadRequestException('El correo no coincide con el de la reserva');
        }
        if (reserva.estado === 'PENDIENTE_PAGO' || reserva.estado === 'PENDIENTE_VERIFICACION') {
            return this.reservasService.aplicarTransicion(reserva, 'CLIENTE_CANCELA', {
                motivoCancelacion: 'CLIENTE_CANCELA',
                porcentajeReembolso: 0,
            });
        }
        const politica = await this.obtenerPoliticaOFallback();
        const horasHastaExperiencia = (reserva.fecha.getTime() - Date.now()) / (60 * 60 * 1000);
        const porcentaje = this.calcularPorcentajeReembolso(horasHastaExperiencia, politica);
        try {
            return await this.reservasService.aplicarTransicion(reserva, 'CLIENTE_CANCELA', { motivoCancelacion: 'CLIENTE_CANCELA', porcentajeReembolso: porcentaje }, { umbralReembolsoParcialHoras: politica.reembolsoParcialHoras });
        }
        catch (error) {
            throw new BadRequestException(error.message);
        }
    }
    async cancelarPorHacienda(reservaId) {
        const reserva = await this.reservasService.obtenerPorId(reservaId);
        try {
            return await this.reservasService.aplicarTransicion(reserva, 'HACIENDA_CANCELA', {
                motivoCancelacion: 'HACIENDA_CANCELA',
                porcentajeReembolso: 100,
            });
        }
        catch (error) {
            throw new BadRequestException(error.message);
        }
    }
    async procesarReembolso(reservaId) {
        const reserva = await this.reservasService.obtenerPorId(reservaId);
        if (reserva.porcentajeReembolso === null) {
            throw new BadRequestException('Esta reserva no tiene un porcentaje de reembolso calculado — no viene de cancelarPorCliente/cancelarPorHacienda.');
        }
        const montoReembolsoCentavos = Math.round((reserva.montoCentavos * reserva.porcentajeReembolso) / 100);
        if (reserva.metodoPago === 'KUSHKI') {
            if (!reserva.kushkiTicketNumber) {
                throw new BadRequestException('La reserva no tiene un ticketNumber de Kushki para reembolsar.');
            }
            const esParcial = reserva.porcentajeReembolso < 100;
            const resultado = await this.kushki.refund(reserva.kushkiTicketNumber, esParcial ? montoReembolsoCentavos : undefined);
            if (!resultado.approved) {
                throw new BadRequestException(`Kushki rechazó el reembolso: ${resultado.responseCode} ${resultado.responseText}`);
            }
        }
        else {
            this.logger.warn(`Reembolso de transferencia para la reserva ${reservaId}: ` +
                `$${(montoReembolsoCentavos / 100).toFixed(2)} a procesar manualmente por el Gestor de Reservas.`);
        }
        try {
            return await this.reservasService.aplicarTransicion(reserva, 'REEMBOLSO_PROCESADO', {});
        }
        catch (error) {
            throw new BadRequestException(error.message);
        }
    }
    calcularPorcentajeReembolso(horasHastaExperiencia, politica) {
        if (horasHastaExperiencia >= politica.reembolsoCompletoHoras)
            return 100;
        if (horasHastaExperiencia >= politica.reembolsoParcialHoras) {
            return politica.reembolsoParcialPorcentaje;
        }
        return 0;
    }
    async obtenerPoliticaOFallback() {
        const politica = await this.strapi.getPoliticaCancelacion();
        if (politica)
            return politica;
        this.logger.warn('PoliticaCancelacion no disponible en Strapi — usando valores por defecto (72h/100%, 24h/50%).');
        return {
            reembolsoCompletoHoras: 72,
            reembolsoParcialHoras: 24,
            reembolsoParcialPorcentaje: 50,
            verificacionSlaHorasHabiles: 24,
        };
    }
};
CancelacionService = CancelacionService_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ReservasService,
        StrapiService,
        KushkiService])
], CancelacionService);
export { CancelacionService };
//# sourceMappingURL=cancelacion.service.js.map