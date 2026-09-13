var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { StrapiService } from '../cms/strapi.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ConfirmacionEmailService } from './email/confirmacion-email.service.js';
import { efectosPorDefecto, transicionar } from './reserva.fsm.js';
const ESTADOS_QUE_OCUPAN_CUPO = [
    'INICIADA',
    'PENDIENTE_PAGO',
    'PENDIENTE_VERIFICACION',
    'CONFIRMADA',
    'COMPLETADA',
];
let ReservasService = class ReservasService {
    prisma;
    strapi;
    confirmacionEmail;
    constructor(prisma, strapi, confirmacionEmail) {
        this.prisma = prisma;
        this.strapi = strapi;
        this.confirmacionEmail = confirmacionEmail;
    }
    async verificarDisponibilidad(params) {
        const cms = await this.obtenerCmsOFallar(params);
        return this.calcularDisponibilidad(params, cms);
    }
    async crear(dto) {
        const fecha = new Date(dto.fecha);
        const cms = await this.obtenerCmsOFallar(dto);
        const disponibilidad = await this.calcularDisponibilidad({ experienciaId: dto.experienciaId, eventoId: dto.eventoId, fecha, personas: dto.personas }, cms);
        if (!disponibilidad.disponible) {
            throw new ConflictException(`No hay cupo para esa fecha (quedan ${disponibilidad.cuposRestantes}). Prueba con otra fecha u horario.`);
        }
        const reserva = await this.prisma.reserva.create({
            data: {
                experienciaId: dto.experienciaId,
                eventoId: dto.eventoId,
                fecha,
                personas: dto.personas,
                clienteNombre: dto.clienteNombre,
                clienteEmail: dto.clienteEmail,
                clienteTelefono: dto.clienteTelefono,
                montoCentavos: Math.round(cms.precioUsd * 100) * dto.personas,
            },
        });
        return this.aplicarTransicion(reserva, dto.metodoPago === 'kushki' ? 'SELECCIONAR_PAGO_KUSHKI' : 'SELECCIONAR_TRANSFERENCIA', { metodoPago: dto.metodoPago === 'kushki' ? 'KUSHKI' : 'TRANSFERENCIA' });
    }
    async obtenerPorId(id) {
        return this.obtenerOFallar(id);
    }
    async listar() {
        return this.prisma.reserva.findMany({
            orderBy: { createdAt: 'desc' },
        });
    }
    async marcarPagoAprobado(id, kushkiTicketNumber) {
        const reserva = await this.obtenerOFallar(id);
        return this.aplicarTransicion(reserva, 'PAGO_APROBADO', { kushkiTicketNumber });
    }
    async marcarPagoRechazado(id) {
        const reserva = await this.obtenerOFallar(id);
        return this.aplicarTransicion(reserva, 'PAGO_RECHAZADO', {});
    }
    async marcarComprobanteSubido(id, comprobanteArchivo) {
        const reserva = await this.obtenerOFallar(id);
        return this.aplicarTransicion(reserva, 'COMPROBANTE_SUBIDO', { comprobanteArchivo });
    }
    async verificarComprobante(id, aprobado) {
        const reserva = await this.obtenerOFallar(id);
        return this.aplicarTransicion(reserva, aprobado ? 'COMPROBANTE_VERIFICADO' : 'COMPROBANTE_RECHAZADO', {});
    }
    async expirarReservasVencidas() {
        const politica = await this.strapi.getPoliticaCancelacion();
        const slaVerificacionHoras = politica?.verificacionSlaHorasHabiles ?? 24;
        const ahora = Date.now();
        const limitePendientePago = new Date(ahora - 48 * 60 * 60 * 1000);
        const limitePendienteVerificacion = new Date(ahora - slaVerificacionHoras * 60 * 60 * 1000);
        const vencidas = await this.prisma.reserva.findMany({
            where: {
                OR: [
                    { estado: 'PENDIENTE_PAGO', createdAt: { lt: limitePendientePago } },
                    { estado: 'PENDIENTE_VERIFICACION', createdAt: { lt: limitePendienteVerificacion } },
                ],
            },
        });
        for (const reserva of vencidas) {
            await this.aplicarTransicion(reserva, 'TIEMPO_EXPIRADO', {});
        }
    }
    async obtenerCmsOFallar(params) {
        const cms = params.experienciaId
            ? await this.strapi.getCapacidadExperiencia(params.experienciaId)
            : await this.strapi.getCapacidadEvento(params.eventoId);
        if (!cms) {
            throw new NotFoundException('Experiencia/Evento no encontrado en el CMS');
        }
        return cms;
    }
    async calcularDisponibilidad(params, cms) {
        if (!cms.disponible) {
            return { disponible: false, cuposRestantes: 0 };
        }
        const { _sum } = await this.prisma.reserva.aggregate({
            _sum: { personas: true },
            where: {
                ...(params.experienciaId
                    ? { experienciaId: params.experienciaId }
                    : { eventoId: params.eventoId }),
                fecha: params.fecha,
                estado: { in: ESTADOS_QUE_OCUPAN_CUPO },
            },
        });
        const cuposRestantes = cms.capacidad - (_sum.personas ?? 0);
        return {
            disponible: cuposRestantes >= params.personas,
            cuposRestantes: Math.max(cuposRestantes, 0),
        };
    }
    async obtenerOFallar(id) {
        const reserva = await this.prisma.reserva.findUnique({ where: { id } });
        if (!reserva)
            throw new NotFoundException(`Reserva ${id} no encontrada`);
        return reserva;
    }
    async aplicarTransicion(reserva, evento, datosAdicionales, ctxOverrides = {}) {
        const reservaConDatos = { ...reserva, ...datosAdicionales };
        const nuevoEstado = transicionar(reserva.estado, evento, { ...this.construirContexto(reservaConDatos), ...ctxOverrides }, this.construirEfectos(reservaConDatos));
        return this.prisma.reserva.update({
            where: { id: reserva.id },
            data: { estado: nuevoEstado, ...datosAdicionales },
        });
    }
    construirContexto(reserva) {
        return {
            metodoPago: reserva.metodoPago ? reserva.metodoPago.toLowerCase() : null,
            horasHastaExperiencia: (reserva.fecha.getTime() - Date.now()) / (60 * 60 * 1000),
            asistenciaRegistrada: reserva.asistenciaRegistrada ?? undefined,
        };
    }
    construirEfectos(reserva) {
        return {
            ...efectosPorDefecto,
            enviarConfirmacion: () => this.confirmacionEmail.enviarConfirmacion({
                id: reserva.id,
                clienteNombre: reserva.clienteNombre,
                clienteEmail: reserva.clienteEmail,
                fecha: reserva.fecha,
                personas: reserva.personas,
                montoCentavos: reserva.montoCentavos,
            }),
            notificarClienteRechazo: () => this.confirmacionEmail.notificarRechazo(reserva, 'El comprobante de transferencia fue rechazado por el equipo de reservas.'),
            notificarGestorReservas: () => this.confirmacionEmail.notificarGestorNuevoComprobante(reserva.id),
        };
    }
};
__decorate([
    Cron(CronExpression.EVERY_HOUR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReservasService.prototype, "expirarReservasVencidas", null);
ReservasService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService,
        StrapiService,
        ConfirmacionEmailService])
], ReservasService);
export { ReservasService };
//# sourceMappingURL=reservas.service.js.map