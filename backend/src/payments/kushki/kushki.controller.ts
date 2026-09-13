// @spec-anchor: pagos/kushki
import {
  BadRequestException,
  Body,
  Controller,
  Headers,
  HttpCode,
  Logger,
  NotFoundException,
  Post,
} from '@nestjs/common';
import { ReservasService } from '../../reservas/reservas.service.js';
import { isCreateChargeDto } from './dto/create-charge.dto.js';
import { KushkiService } from './kushki.service.js';

@Controller('payments/kushki')
export class KushkiController {
  private readonly logger = new Logger(KushkiController.name);

  constructor(
    private readonly kushkiService: KushkiService,
    private readonly reservasService: ReservasService,
  ) {}

  /**
   * PAG-002 — Recibe el token de tarjeta ya tokenizado por el widget de
   * Kushki en el frontend y crea el cargo. El resultado inmediato de esta
   * llamada es solo el estado del intento; la confirmación final asíncrona
   * llega por el webhook (PAG-003) y dispara la transición en la FSM de
   * reservas (pagos/fsm-reserva).
   */
  @Post('charge')
  async createCharge(@Body() body: unknown) {
    if (!isCreateChargeDto(body)) {
      throw new BadRequestException('Payload de cargo inválido');
    }

    // El monto a cobrar nunca se confía al cliente: si `reservaId`
    // corresponde a una Reserva real, se usa SU monto (calculado en el
    // servidor al crearla), ignorando lo que haya mandado el frontend.
    // Si no existe (ej. la página de prueba manual /pagos/prueba, con
    // `reservaId: "prueba-manual"`), se mantiene el monto recibido — no
    // hay nada contra qué validarlo.
    let amountCents = body.amountCents;
    try {
      const reserva = await this.reservasService.obtenerPorId(body.reservaId);
      if (reserva.montoCentavos !== body.amountCents) {
        this.logger.warn(
          `Monto recibido del cliente (${body.amountCents}) no coincide con el de la ` +
            `reserva ${body.reservaId} (${reserva.montoCentavos}) — se usa el de la reserva.`,
        );
      }
      amountCents = reserva.montoCentavos;
    } catch (error) {
      if (!(error instanceof NotFoundException)) throw error;
    }

    return this.kushkiService.createCharge({ ...body, amountCents });
  }

  /**
   * PAG-003 — Webhook de confirmación de Kushki. El header con el nombre
   * configurado en `kushkiConfig.webhookHeaderName` (registrado al crear
   * el cargo, ver kushki.service.ts) debe llegar con el secreto esperado.
   *
   * El `reservaId` viaja en `metadata.reservaId` porque así se envió al
   * crear el cargo (ver `createCharge` de kushki.service.ts) — Kushki
   * reenvía el objeto `metadata` tal cual en la notificación. **No pude
   * confirmar esta forma exacta del payload del webhook contra la
   * documentación de Kushki** (sí confirmé el mecanismo de autenticación
   * por header, ver kushki.service.ts) — probar con un webhook real de
   * sandbox y ajustar el parseo si el campo viene en otro lugar.
   */
  @Post('webhook')
  @HttpCode(200)
  async handleWebhook(
    @Body() body: unknown,
    @Headers('x-hacienda-webhook-secret') webhookSecret: string | undefined,
  ) {
    if (!this.kushkiService.verifyWebhookHeader(webhookSecret)) {
      throw new BadRequestException('Webhook no autenticado');
    }

    this.logger.log(`Webhook de Kushki verificado: ${JSON.stringify(body)}`);

    const evento = body as {
      event?: string;
      ticketNumber?: string;
      metadata?: { reservaId?: string };
      details?: { metadata?: { reservaId?: string } };
    };
    const reservaId = evento.metadata?.reservaId || evento.details?.metadata?.reservaId;

    if (!reservaId) {
      this.logger.warn('Webhook sin metadata.reservaId — no se aplica ninguna transición.');
      return { received: true };
    }

    try {
      if (evento.event === 'approvedTransaction') {
        await this.reservasService.marcarPagoAprobado(reservaId, evento.ticketNumber);
      } else if (evento.event === 'declinedTransaction') {
        await this.reservasService.marcarPagoRechazado(reservaId);
      } else {
        this.logger.warn(`Webhook con evento desconocido: ${evento.event}`);
      }
    } catch (error) {
      // Kushki reintenta si no responde 200 — se loguea el fallo interno
      // pero igual se confirma la recepción para no generar una tormenta
      // de reintentos por un problema de nuestro lado.
      this.logger.error(`Error aplicando la transición del webhook: ${String(error)}`);
    }

    return { received: true };
  }
}
