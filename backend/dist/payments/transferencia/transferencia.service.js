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
import { Inject, Injectable } from '@nestjs/common';
import transferenciaConfig from './transferencia.config.js';
export const TIPOS_PERMITIDOS = new Set(['image/jpeg', 'image/png', 'application/pdf']);
const TAMANO_MAXIMO_BYTES = 5 * 1024 * 1024;
let TransferenciaService = class TransferenciaService {
    config;
    constructor(config) {
        this.config = config;
    }
    datosBancarios(reservaId, montoUsd) {
        return {
            titular: this.config.titular,
            banco: this.config.banco,
            tipoCuenta: this.config.tipoCuenta,
            numeroCuenta: this.config.numeroCuenta,
            cedulaRuc: this.config.cedulaRuc,
            emailComprobante: this.config.emailComprobante,
            referencia: `HS-${reservaId.toUpperCase()}`,
            montoUsd,
        };
    }
    validarComprobante(archivo) {
        if (!TIPOS_PERMITIDOS.has(archivo.mimetype)) {
            return { valido: false, error: 'Formato no permitido. Usa JPG, PNG o PDF.' };
        }
        if (archivo.size > TAMANO_MAXIMO_BYTES) {
            return { valido: false, error: 'El archivo supera el máximo de 5 MB.' };
        }
        return { valido: true };
    }
};
TransferenciaService = __decorate([
    Injectable(),
    __param(0, Inject(transferenciaConfig.KEY)),
    __metadata("design:paramtypes", [void 0])
], TransferenciaService);
export { TransferenciaService };
//# sourceMappingURL=transferencia.service.js.map