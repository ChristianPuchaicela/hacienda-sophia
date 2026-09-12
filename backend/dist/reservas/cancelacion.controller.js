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
import { BadRequestException, Body, Controller, Param, Post } from '@nestjs/common';
import { CancelacionService } from './cancelacion.service.js';
let CancelacionController = class CancelacionController {
    cancelacionService;
    constructor(cancelacionService) {
        this.cancelacionService = cancelacionService;
    }
    async cancelar(id, body) {
        const motivo = body?.motivo;
        if (motivo !== 'cliente' && motivo !== 'hacienda') {
            throw new BadRequestException('motivo es requerido ("cliente" o "hacienda")');
        }
        return motivo === 'cliente'
            ? this.cancelacionService.cancelarPorCliente(id)
            : this.cancelacionService.cancelarPorHacienda(id);
    }
    async procesarReembolso(id) {
        return this.cancelacionService.procesarReembolso(id);
    }
};
__decorate([
    Post(':id/cancelar'),
    __param(0, Param('id')),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CancelacionController.prototype, "cancelar", null);
__decorate([
    Post(':id/procesar-reembolso'),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CancelacionController.prototype, "procesarReembolso", null);
CancelacionController = __decorate([
    Controller('reservas'),
    __metadata("design:paramtypes", [CancelacionService])
], CancelacionController);
export { CancelacionController };
//# sourceMappingURL=cancelacion.controller.js.map