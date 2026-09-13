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
import { BadRequestException, Body, Controller, Get, NotFoundException, Param, Post, Query, StreamableFile, UploadedFile, UseGuards, UseInterceptors, } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { createReadStream, existsSync, mkdirSync, unlink } from 'node:fs';
import { diskStorage } from 'multer';
import { basename, extname, join } from 'node:path';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard.js';
import { Roles } from '../../auth/roles.decorator.js';
import { RolesGuard } from '../../auth/roles.guard.js';
import { ReservasService } from '../../reservas/reservas.service.js';
import { TIPOS_PERMITIDOS, TransferenciaService } from './transferencia.service.js';
const CARPETA_COMPROBANTES = join(process.cwd(), 'uploads', 'comprobantes');
let TransferenciaController = class TransferenciaController {
    transferenciaService;
    reservasService;
    constructor(transferenciaService, reservasService) {
        this.transferenciaService = transferenciaService;
        this.reservasService = reservasService;
    }
    datosBancarios(reservaId, montoUsd) {
        if (!reservaId) {
            throw new BadRequestException('Falta reservaId');
        }
        const monto = Number(montoUsd);
        if (!Number.isFinite(monto) || monto <= 0) {
            throw new BadRequestException('montoUsd inválido');
        }
        return this.transferenciaService.datosBancarios(reservaId, monto);
    }
    async subirComprobante(reservaId, archivo) {
        if (!archivo) {
            throw new BadRequestException('Falta el archivo del comprobante');
        }
        const validacion = this.transferenciaService.validarComprobante(archivo);
        if (!validacion.valido) {
            unlink(archivo.path, () => { });
            throw new BadRequestException(validacion.error);
        }
        if (!reservaId) {
            unlink(archivo.path, () => { });
            throw new BadRequestException('Falta reservaId');
        }
        try {
            await this.reservasService.marcarComprobanteSubido(reservaId, archivo.filename);
        }
        catch (error) {
            unlink(archivo.path, () => { });
            if (error instanceof NotFoundException)
                throw error;
            throw new BadRequestException(error.message);
        }
        return { recibido: true, archivo: archivo.filename };
    }
    descargarComprobante(archivo) {
        const ruta = join(CARPETA_COMPROBANTES, basename(archivo));
        if (!existsSync(ruta)) {
            throw new NotFoundException('Comprobante no encontrado');
        }
        return new StreamableFile(createReadStream(ruta));
    }
};
__decorate([
    Get('datos-bancarios'),
    __param(0, Query('reservaId')),
    __param(1, Query('montoUsd')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], TransferenciaController.prototype, "datosBancarios", null);
__decorate([
    Post('comprobante'),
    UseInterceptors(FileInterceptor('comprobante', {
        storage: diskStorage({
            destination: (_req, _file, callback) => {
                if (!existsSync(CARPETA_COMPROBANTES)) {
                    mkdirSync(CARPETA_COMPROBANTES, { recursive: true });
                }
                callback(null, CARPETA_COMPROBANTES);
            },
            filename: (_req, file, callback) => {
                const sufijo = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
                callback(null, `${sufijo}${extname(file.originalname)}`);
            },
        }),
        fileFilter: (_req, file, callback) => {
            if (!TIPOS_PERMITIDOS.has(file.mimetype)) {
                callback(new BadRequestException('Formato no permitido. Usa JPG, PNG o PDF.'), false);
                return;
            }
            callback(null, true);
        },
        limits: { fileSize: 15 * 1024 * 1024 },
    })),
    __param(0, Body('reservaId')),
    __param(1, UploadedFile()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TransferenciaController.prototype, "subirComprobante", null);
__decorate([
    Get('comprobante/:archivo'),
    UseGuards(JwtAuthGuard, RolesGuard),
    Roles('GESTOR_RESERVAS', 'SUPER_ADMIN'),
    __param(0, Param('archivo')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", StreamableFile)
], TransferenciaController.prototype, "descargarComprobante", null);
TransferenciaController = __decorate([
    Controller('payments/transferencia'),
    __metadata("design:paramtypes", [TransferenciaService,
        ReservasService])
], TransferenciaController);
export { TransferenciaController };
//# sourceMappingURL=transferencia.controller.js.map