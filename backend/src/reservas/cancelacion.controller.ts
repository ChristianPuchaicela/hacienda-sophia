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
   * Con `motivo: "cliente"` (la página pública "Mi reserva") se exige
   * también `clienteEmail`, verificado contra el de la Reserva — mismo
   * criterio que `GET /reservas/:id/buscar`, no es autenticación real.
   *
   * TODO(auth): con `motivo: "hacienda"` no hay ningún control de acceso
   * — nada impide que cualquiera lo llame así. Mismo gap que
   * `POST /reservas/:id/verificar-comprobante`.
   */
  @Post(':id/cancelar')
  async cancelar(@Param('id') id: string, @Body() body: unknown) {
    const { motivo, clienteEmail } = body as { motivo?: unknown; clienteEmail?: unknown };
    if (motivo !== 'cliente' && motivo !== 'hacienda') {
      throw new BadRequestException('motivo es requerido ("cliente" o "hacienda")');
    }
    if (motivo === 'hacienda') {
      return this.cancelacionService.cancelarPorHacienda(id);
    }
    if (typeof clienteEmail !== 'string' || !clienteEmail.includes('@')) {
      throw new BadRequestException('clienteEmail es requerido para cancelar como cliente');
    }
    return this.cancelacionService.cancelarPorCliente(id, clienteEmail);
  }

  /** POL-006/007 — el Gestor de Reservas confirma que el reembolso ya se
   * ejecutó (Kushki: se llama a su API; transferencia: manual). */
  @Post(':id/procesar-reembolso')
  async procesarReembolso(@Param('id') id: string) {
    return this.cancelacionService.procesarReembolso(id);
  }
}
