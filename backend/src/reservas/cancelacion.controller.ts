// @spec-anchor: pagos/cancelacion-y-reembolsos
// @spec-anchor: arquitectura/autenticacion-backend
import { BadRequestException, Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { CancelacionService } from './cancelacion.service.js';

@Controller('reservas')
export class CancelacionController {
  constructor(private readonly cancelacionService: CancelacionService) {}

  /**
   * POL-001..004 — cancelación pública iniciada por el cliente (página
   * "Mi reserva"). Exige `clienteEmail`, verificado contra el de la
   * Reserva — mismo criterio que `GET /reservas/:id/buscar`, no es
   * autenticación real (no hay cuentas de cliente en este proyecto). La
   * cancelación por Hacienda (POL-005) vive en su propio endpoint
   * protegido — ver `cancelarPorHacienda` más abajo.
   */
  /** arquitectura/rate-limiting (auditoría 2026-09-14) — mismo criterio
   * que `GET /reservas/:id/buscar`: es, en la práctica, un chequeo de
   * credencial (id + correo). */
  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  @Post(':id/cancelar')
  async cancelar(@Param('id') id: string, @Body() body: unknown) {
    const { clienteEmail } = (body as { clienteEmail?: unknown }) ?? {};
    if (typeof clienteEmail !== 'string' || !clienteEmail.includes('@')) {
      throw new BadRequestException('clienteEmail es requerido');
    }
    return this.cancelacionService.cancelarPorCliente(id, clienteEmail);
  }

  /** POL-005 — Hacienda cancela la experiencia (fuerza mayor, clima, cupo
   * mínimo no alcanzado). Acción de staff — reembolso 100% siempre. */
  @Post(':id/cancelar-hacienda')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('GESTOR_RESERVAS', 'SUPER_ADMIN')
  async cancelarPorHacienda(@Param('id') id: string) {
    return this.cancelacionService.cancelarPorHacienda(id);
  }

  /** POL-006/007 — el Gestor de Reservas confirma que el reembolso ya se
   * ejecutó (Kushki: se llama a su API; transferencia: manual). Acción
   * de staff. */
  @Post(':id/procesar-reembolso')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('GESTOR_RESERVAS', 'SUPER_ADMIN')
  async procesarReembolso(@Param('id') id: string) {
    return this.cancelacionService.procesarReembolso(id);
  }
}
