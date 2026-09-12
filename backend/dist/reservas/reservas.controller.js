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
import { BadRequestException, Body, Controller, Get, NotFoundException, Param, Post, Query, } from '@nestjs/common';
import { validarCrearReservaDto } from './dto/crear-reserva.dto.js';
import { ReservasService } from './reservas.service.js';
let ReservasController = class ReservasController {
    reservasService;
    constructor(reservasService) {
        this.reservasService = reservasService;
    }
    async disponibilidad(experienciaId, eventoId, fecha, personas) {
        if (!fecha || Number.isNaN(Date.parse(fecha))) {
            throw new BadRequestException('fecha inválida');
        }
        const personasNum = Number(personas);
        if (!Number.isInteger(personasNum) || personasNum <= 0) {
            throw new BadRequestException('personas debe ser un entero positivo');
        }
        const experienciaIdVal = experienciaId || undefined;
        const eventoIdVal = eventoId || undefined;
        if ((experienciaIdVal === undefined) === (eventoIdVal === undefined)) {
            throw new BadRequestException('Debes indicar exactamente uno: experienciaId o eventoId');
        }
        return this.reservasService.verificarDisponibilidad({
            experienciaId: experienciaIdVal,
            eventoId: eventoIdVal,
            fecha: new Date(fecha),
            personas: personasNum,
        });
    }
    async crear(body) {
        const error = validarCrearReservaDto(body);
        if (error)
            throw new BadRequestException(error);
        return this.reservasService.crear(body);
    }
    async obtener(id) {
        return this.reservasService.obtenerPorId(id);
    }
    async verificarComprobante(id, body) {
        const aprobado = body?.aprobado;
        if (typeof aprobado !== 'boolean') {
            throw new BadRequestException('aprobado (boolean) es requerido');
        }
        try {
            return await this.reservasService.verificarComprobante(id, aprobado);
        }
        catch (e) {
            if (e instanceof NotFoundException)
                throw e;
            throw new BadRequestException(e.message);
        }
    }
};
__decorate([
    Get('disponibilidad'),
    __param(0, Query('experienciaId')),
    __param(1, Query('eventoId')),
    __param(2, Query('fecha')),
    __param(3, Query('personas')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], ReservasController.prototype, "disponibilidad", null);
__decorate([
    Post(),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReservasController.prototype, "crear", null);
__decorate([
    Get(':id'),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ReservasController.prototype, "obtener", null);
__decorate([
    Post(':id/verificar-comprobante'),
    __param(0, Param('id')),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ReservasController.prototype, "verificarComprobante", null);
ReservasController = __decorate([
    Controller('reservas'),
    __metadata("design:paramtypes", [ReservasService])
], ReservasController);
export { ReservasController };
//# sourceMappingURL=reservas.controller.js.map