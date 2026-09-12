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
var KushkiService_1;
import { Inject, Injectable, Logger } from '@nestjs/common';
import { timingSafeEqual } from 'node:crypto';
import kushkiConfig from './kushki.config.js';
let KushkiService = KushkiService_1 = class KushkiService {
    config;
    logger = new Logger(KushkiService_1.name);
    constructor(config) {
        this.config = config;
    }
    async createCharge(dto) {
        if (!this.config.privateMerchantId) {
            throw new Error('KUSHKI_PRIVATE_MERCHANT_ID no configurado. Ver backend/.env.example ' +
                'para credenciales de sandbox mientras el cliente entrega las reales.');
        }
        const response = await fetch(`${this.config.baseUrl}/card/v1/charges`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Private-Merchant-Id': this.config.privateMerchantId,
            },
            body: JSON.stringify({
                token: dto.token,
                amount: {
                    subtotalIva: 0,
                    subtotalIva0: dto.amountCents / 100,
                    iva: 0,
                    currency: 'USD',
                },
                metadata: { reservaId: dto.reservaId },
                ...(this.config.webhookCallbackUrl && {
                    webhooks: [
                        {
                            events: ['approvedTransaction', 'declinedTransaction'],
                            urls: [this.config.webhookCallbackUrl],
                            headers: [
                                {
                                    label: this.config.webhookHeaderName,
                                    value: this.config.webhookHeaderSecret,
                                },
                            ],
                        },
                    ],
                }),
            }),
        });
        const body = (await response.json());
        if (!response.ok) {
            const responseCode = body.details?.responseCode ?? body.code;
            const responseText = body.details?.responseText ?? body.message;
            this.logger.warn(`Cargo Kushki rechazado para reserva ${dto.reservaId}: ${responseCode} ${responseText}`);
            return { approved: false, responseCode, responseText };
        }
        return { approved: true, ticketNumber: body.ticketNumber };
    }
    async refund(ticketNumber, amountCentsParcial) {
        if (!this.config.privateMerchantId) {
            throw new Error('KUSHKI_PRIVATE_MERCHANT_ID no configurado. Ver backend/.env.example ' +
                'para credenciales de sandbox mientras el cliente entrega las reales.');
        }
        const esParcial = amountCentsParcial !== undefined;
        const response = await fetch(`${this.config.baseUrl}/v1/refund/${ticketNumber}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Private-Merchant-Id': this.config.privateMerchantId,
            },
            ...(esParcial && {
                body: JSON.stringify({
                    amount: {
                        subtotalIva: 0,
                        subtotalIva0: amountCentsParcial / 100,
                        iva: 0,
                        currency: 'USD',
                    },
                }),
            }),
        });
        const body = (await response.json());
        if (!response.ok) {
            this.logger.warn(`Reembolso Kushki fallido para ticket ${ticketNumber}: ${body.code} ${body.message}`);
            return { approved: false, responseCode: body.code, responseText: body.message };
        }
        return { approved: true, ticketNumber: body.ticketNumber ?? ticketNumber };
    }
    verifyWebhookHeader(receivedSecret) {
        if (!this.config.webhookHeaderSecret) {
            this.logger.warn('KUSHKI_WEBHOOK_HEADER_SECRET no configurado: rechazando webhook por defecto.');
            return false;
        }
        if (!receivedSecret)
            return false;
        const expectedBuf = Buffer.from(this.config.webhookHeaderSecret, 'utf8');
        const receivedBuf = Buffer.from(receivedSecret, 'utf8');
        if (expectedBuf.length !== receivedBuf.length)
            return false;
        return timingSafeEqual(expectedBuf, receivedBuf);
    }
};
KushkiService = KushkiService_1 = __decorate([
    Injectable(),
    __param(0, Inject(kushkiConfig.KEY)),
    __metadata("design:paramtypes", [void 0])
], KushkiService);
export { KushkiService };
//# sourceMappingURL=kushki.service.js.map