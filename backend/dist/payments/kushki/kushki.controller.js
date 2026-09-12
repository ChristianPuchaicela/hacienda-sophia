var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var KushkiController_1;
import { BadRequestException, Body, Controller, Headers, HttpCode, Logger, NotFoundException, Post, } from '@nestjs/common';
import { ReservasService } from '../../reservas/reservas.service.js';
import { isCreateChargeDto } from './dto/create-charge.dto.js';
import { KushkiService } from './kushki.service.js';
let KushkiController = KushkiController_1 = class KushkiController {
    kushkiService;
    reservasService;
    logger = new Logger(KushkiController_1.name);
    constructor(kushkiService, reservasService) {
        this.kushkiService = kushkiService;
        this.reservasService = reservasService;
    }
    async createCharge(body) {
        if (!isCreateChargeDto(body)) {
            throw new BadRequestException('Payload de cargo inválido');
        }
        let amountCents = body.amountCents;
        try {
            const reserva = await this.reservasService.obtenerPorId(body.reservaId);
            if (reserva.montoCentavos !== body.amountCents) {
                this.logger.warn(`Monto recibido del cliente (${body.amountCents}) no coincide con el de la ` +
                    `reserva ${body.reservaId} (${reserva.montoCentavos}) — se usa el de la reserva.`);
            }
            amountCents = reserva.montoCentavos;
        }
        catch (error) {
            if (!(error instanceof NotFoundException))
                throw error;
        }
        return this.kushkiService.createCharge({ ...body, amountCents });
    }
    async handleWebhook(body, webhookSecret) {
        if (!this.kushkiService.verifyWebhookHeader(webhookSecret)) {
            throw new BadRequestException('Webhook no autenticado');
        }
        this.logger.log(`Webhook de Kushki verificado: ${JSON.stringify(body)}`);
        const evento = body;
        const reservaId = evento.metadata?.reservaId;
        if (!reservaId) {
            this.logger.warn('Webhook sin metadata.reservaId — no se aplica ninguna transición.');
            return { received: true };
        }
        try {
            if (evento.event === 'approvedTransaction') {
                await this.reservasService.marcarPagoAprobado(reservaId, evento.ticketNumber);
            }
            else if (evento.event === 'declinedTransaction') {
                await this.reservasService.marcarPagoRechazado(reservaId);
            }
            else {
                this.logger.warn(`Webhook con evento desconocido: ${evento.event}`);
            }
        }
        catch (error) {
            this.logger.error(`Error aplicando la transición del webhook: ${String(error)}`);
        }
        return { received: true };
    }
};
__decorate([
    Post('charge'),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], KushkiController.prototype, "createCharge", null);
__decorate([
    Post('webhook'),
    HttpCode(200),
    __param(0, Body()),
    __param(1, Headers('x-hacienda-webhook-secret')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], KushkiController.prototype, "handleWebhook", null);
KushkiController = KushkiController_1 = __decorate([
    Controller('payments/kushki'),
    __metadata("design:paramtypes", [KushkiService,
        ReservasService])
], KushkiController);
export { KushkiController };
//# sourceMappingURL=kushki.controller.js.map