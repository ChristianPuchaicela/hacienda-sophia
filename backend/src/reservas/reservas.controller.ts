// @spec-anchor: funcionales/motor-reservas
// @spec-anchor: arquitectura/autenticacion-backend
import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { validarCrearReservaDto, type CrearReservaDto } from './dto/crear-reserva.dto.js';
import { ReservasService } from './reservas.service.js';

@Controller('reservas')
export class ReservasController {
  constructor(private readonly reservasService: ReservasService) {}

  /** RF-007 — verificación de disponibilidad en tiempo real, sin crear nada. */
  @Get('disponibilidad')
  async disponibilidad(
    @Query('experienciaId') experienciaId: string | undefined,
    @Query('eventoId') eventoId: string | undefined,
    @Query('fecha') fecha: string | undefined,
    @Query('personas') personas: string | undefined,
  ) {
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

  /** RF-007 — crea la reserva (ya con método de pago elegido). */
  @Post()
  async crear(@Body() body: unknown) {
    const error = validarCrearReservaDto(body);
    if (error) throw new BadRequestException(error);
    return this.reservasService.crear(body as CrearReservaDto);
  }

  /** RF-007 — listado de todas las reservas para el panel de staff. */
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('GESTOR_RESERVAS', 'SUPER_ADMIN')
  async listar() {
    return this.reservasService.listar();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('GESTOR_RESERVAS', 'SUPER_ADMIN')
  async obtener(@Param('id') id: string) {
    return this.reservasService.obtenerPorId(id);
  }

  /**
   * Consulta pública de "Mi reserva" — a propósito sin login (el cliente
   * no tiene cuenta en este proyecto): exige el correo del cliente
   * además del id — el id por sí solo (un `cuid()`, difícil de adivinar)
   * ya es una barrera razonable, pero este segundo dato evita que alguien
   * con acceso casual a un id ajeno (ej. lo vio en la URL de otra
   * persona) vea o cancele esa reserva. No reemplaza autenticación real,
   * pero es deliberado acá — a diferencia de las acciones de staff de
   * este archivo, que sí requieren login (ver `verificarComprobante`).
   */
  /** arquitectura/rate-limiting (auditoría 2026-09-14) — más estricto que
   * el límite global: en la práctica este endpoint es un chequeo de
   * credencial (id + correo), no una consulta genérica. */
  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  @Get(':id/buscar')
  async buscar(@Param('id') id: string, @Query('clienteEmail') clienteEmail: string | undefined) {
    if (!clienteEmail) {
      throw new BadRequestException('clienteEmail es requerido');
    }
    const reserva = await this.reservasService.obtenerPorId(id);
    if (reserva.clienteEmail.toLowerCase() !== clienteEmail.toLowerCase()) {
      // Mismo mensaje que "no existe" a propósito: no confirmar que el id
      // es válido cuando el correo no coincide.
      throw new NotFoundException('Reserva no encontrada');
    }
    return reserva;
  }

  /** PAG-007 — el Gestor de Reservas aprueba/rechaza el comprobante.
   * Acción de staff — ver specs/01-arquitectura/autenticacion-backend.md. */
  @Post(':id/verificar-comprobante')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('GESTOR_RESERVAS', 'SUPER_ADMIN')
  async verificarComprobante(@Param('id') id: string, @Body() body: unknown) {
    const aprobado = (body as { aprobado?: unknown })?.aprobado;
    if (typeof aprobado !== 'boolean') {
      throw new BadRequestException('aprobado (boolean) es requerido');
    }
    try {
      return await this.reservasService.verificarComprobante(id, aprobado);
    } catch (e) {
      // ConflictException (pagos/fsm-reserva: carrera detectada por
      // optimistic locking) es un 409 real, no un 400 — no demotearlo.
      if (e instanceof NotFoundException || e instanceof ConflictException) throw e;
      throw new BadRequestException((e as Error).message);
    }
  }
}
