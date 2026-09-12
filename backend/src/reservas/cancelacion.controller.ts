// @spec-anchor: pagos/cancelacion-y-reembolsos
import { BadRequestException, Body, Controller, Param, Post } from '@nestjs/common';
import { CancelacionService } from './cancelacion.service.js';

@Controller('reservas')
export class CancelacionController {
  constructor(private readonly cancelacionService: CancelacionService) {}

  /**
   * POL-001..005 — cancela la reserva. `motivo` distingue si la cancela
   * el cliente o Hacienda (cada uno con su propia regla de reembolso).
   *
   * TODO(auth): sin autenticación/RBAC implementado todavía, nada impide
   * que cualquiera llame esto con `motivo: "hacienda"` — mismo gap que
   * `POST /reservas/:id/verificar-comprobante`.
   */
  @Post(':id/cancelar')
  async cancelar(@Param('id') id: string, @Body() body: unknown) {
    const motivo = (body as { motivo?: unknown })?.motivo;
    if (motivo !== 'cliente' && motivo !== 'hacienda') {
      throw new BadRequestException('motivo es requerido ("cliente" o "hacienda")');
    }
    return motivo === 'cliente'
      ? this.cancelacionService.cancelarPorCliente(id)
      : this.cancelacionService.cancelarPorHacienda(id);
  }

  /** POL-006/007 — el Gestor de Reservas confirma que el reembolso ya se
   * ejecutó (Kushki: se llama a su API; transferencia: manual). */
  @Post(':id/procesar-reembolso')
  async procesarReembolso(@Param('id') id: string) {
    return this.cancelacionService.procesarReembolso(id);
  }
}
