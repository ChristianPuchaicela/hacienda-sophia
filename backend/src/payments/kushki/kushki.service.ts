// @spec-anchor: pagos/kushki
import { Inject, Injectable, Logger } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { timingSafeEqual } from 'node:crypto';
import kushkiConfig from './kushki.config.js';
import type { CreateChargeDto } from './dto/create-charge.dto.js';

export interface KushkiChargeResult {
  approved: boolean;
  ticketNumber?: string;
  /** Código/mensaje de detalle de Kushki (útil para mostrar el motivo de rechazo). */
  responseCode?: string;
  responseText?: string;
}

/**
 * Cliente de la API de Kushki (PAG-002). En desarrollo, `kushkiConfig.env`
 * apunta al ambiente UAT (sandbox) público de Kushki mientras el cliente no
 * entrega las credenciales de su comercio real — ver la nota de
 * implementación en specs/04-pagos-y-reservas/kushki.md. El cambio a
 * producción es solo de variables de entorno, este servicio no cambia.
 *
 * Referencia verificada contra la documentación oficial de Kushki (API
 * Ecuador): POST /card/v1/charges, header Private-Merchant-Id, monto en
 * `amount.subtotalIva0` (decimal, no centavos) + `amount.iva`/`subtotalIva`.
 */
@Injectable()
export class KushkiService {
  private readonly logger = new Logger(KushkiService.name);

  constructor(
    @Inject(kushkiConfig.KEY)
    private readonly config: ConfigType<typeof kushkiConfig>,
  ) {}

  /**
   * PAG-002 — Crea el cargo en Kushki a partir del token generado por el
   * widget (PAG-001). El Backend nunca ve el número de tarjeta.
   *
   * Registra nuestro webhook (PAG-003) directamente en la petición de
   * cargo (`webhooks[]`), con un header propio que Kushki reenvía sin
   * modificar en cada notificación — así no dependemos de que el webhook
   * esté configurado a mano en el dashboard del comercio.
   */
  async createCharge(dto: CreateChargeDto): Promise<KushkiChargeResult> {
    if (!this.config.privateMerchantId) {
      throw new Error(
        'KUSHKI_PRIVATE_MERCHANT_ID no configurado. Ver backend/.env.example ' +
          'para credenciales de sandbox mientras el cliente entrega las reales.',
      );
    }

    const response = await fetch(`${this.config.baseUrl}/card/v1/charges`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Private-Merchant-Id': this.config.privateMerchantId,
      },
      body: JSON.stringify({
        token: dto.token,
        amount: {
          // Kushki espera el monto en formato decimal, no en centavos.
          subtotalIva: 0,
          subtotalIva0: dto.amountCents / 100,
          iva: 0,
          currency: 'USD',
        },
        metadata: { reservaId: dto.reservaId },
        ...(this.config.webhookCallbackUrl && {
          webhooks: [
            {
              events: ['approvedTransaction', 'declinedTransaction'],
              urls: [this.config.webhookCallbackUrl],
              headers: [
                {
                  label: this.config.webhookHeaderName,
                  value: this.config.webhookHeaderSecret,
                },
              ],
            },
          ],
        }),
      }),
    });

    const body = (await response.json()) as {
      ticketNumber?: string;
      code?: string;
      message?: string;
      details?: { responseCode?: string; responseText?: string };
    };

    if (!response.ok) {
      const responseCode = body.details?.responseCode ?? body.code;
      const responseText = body.details?.responseText ?? body.message;
      this.logger.warn(
        `Cargo Kushki rechazado para reserva ${dto.reservaId}: ${responseCode} ${responseText}`,
      );
      return { approved: false, responseCode, responseText };
    }

    return { approved: true, ticketNumber: body.ticketNumber };
  }

  /**
   * POL-006 (pagos/cancelacion-y-reembolsos) — Reembolsa un cargo ya
   * aprobado, a la misma tarjeta. Confirmado contra la documentación
   * oficial de Kushki: `DELETE /v1/refund/{ticketNumber}`, header
   * `Private-Merchant-Id`; un reembolso parcial se pide mandando `amount`
   * en el body (si no se pasa `amountCentsParcial`, es reembolso total,
   * sin body). Kushki advierte que en Ecuador **solo admite un reembolso
   * parcial por transacción** — un segundo intento se rechaza aunque
   * quede saldo.
   */
  async refund(ticketNumber: string, amountCentsParcial?: number): Promise<KushkiChargeResult> {
    if (!this.config.privateMerchantId) {
      throw new Error(
        'KUSHKI_PRIVATE_MERCHANT_ID no configurado. Ver backend/.env.example ' +
          'para credenciales de sandbox mientras el cliente entrega las reales.',
      );
    }

    const esParcial = amountCentsParcial !== undefined;
    const response = await fetch(`${this.config.baseUrl}/v1/refund/${ticketNumber}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Private-Merchant-Id': this.config.privateMerchantId,
      },
      ...(esParcial && {
        body: JSON.stringify({
          amount: {
            subtotalIva: 0,
            subtotalIva0: amountCentsParcial / 100,
            iva: 0,
            currency: 'USD',
          },
        }),
      }),
    });

    const body = (await response.json()) as {
      ticketNumber?: string;
      code?: string;
      message?: string;
    };

    if (!response.ok) {
      this.logger.warn(`Reembolso Kushki fallido para ticket ${ticketNumber}: ${body.code} ${body.message}`);
      return { approved: false, responseCode: body.code, responseText: body.message };
    }

    return { approved: true, ticketNumber: body.ticketNumber ?? ticketNumber };
  }

  /**
   * PAG-003 — Verifica que la notificación del webhook viene de Kushki.
   *
   * A diferencia de otros proveedores, Kushki no firma este webhook con
   * HMAC: reenvía tal cual el header personalizado que nosotros definimos
   * en `webhooks[].headers` al crear el cargo (ver `createCharge`). Por
   * eso la verificación es una comparación directa del valor del header,
   * no un cálculo de firma.
   */
  verifyWebhookHeader(receivedSecret: string | undefined): boolean {
    if (!this.config.webhookHeaderSecret) {
      this.logger.warn(
        'KUSHKI_WEBHOOK_HEADER_SECRET no configurado: rechazando webhook por defecto.',
      );
      return false;
    }
    if (!receivedSecret) return false;

    const expectedBuf = Buffer.from(this.config.webhookHeaderSecret, 'utf8');
    const receivedBuf = Buffer.from(receivedSecret, 'utf8');
    if (expectedBuf.length !== receivedBuf.length) return false;

    return timingSafeEqual(expectedBuf, receivedBuf);
  }
}
