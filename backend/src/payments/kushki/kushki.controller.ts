// @spec-anchor: pagos/kushki
// @spec-anchor: arquitectura/observabilidad-pagos
// @spec-anchor: arquitectura/rate-limiting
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
import { Throttle } from '@nestjs/throttler';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ConfirmacionEmailService } from '../../reservas/email/confirmacion-email.service.js';
import { ReservasService } from '../../reservas/reservas.service.js';
import { isCreateChargeDto } from './dto/create-charge.dto.js';
import { KushkiService } from './kushki.service.js';

/** Resultado persistido para la PRIMERA entrega de un webhook — ver
 * arquitectura/observabilidad-pagos. Una entrega repetida no tiene su
 * propio resultado (no reaplica nada); se cuenta en `vecesRecibido`. */
type ResultadoWebhook = 'aplicado' | 'invalido' | 'error';

@Controller('payments/kushki')
export class KushkiController {
  private readonly logger = new Logger(KushkiController.name);

  constructor(
    private readonly kushkiService: KushkiService,
    private readonly reservasService: ReservasService,
    private readonly prisma: PrismaService,
    private readonly confirmacionEmail: ConfirmacionEmailService,
  ) {}

  /**
   * PAG-002 — Recibe el token de tarjeta ya tokenizado por el widget de
   * Kushki en el frontend y crea el cargo. El resultado inmediato de esta
   * llamada es solo el estado del intento; la confirmación final asíncrona
   * llega por el webhook (PAG-003) y dispara la transición en la FSM de
   * reservas (pagos/fsm-reserva).
   */
  /** arquitectura/rate-limiting — más estricto que el límite global:
   * ningún usuario legítimo reintenta un cargo real 10 veces en un
   * minuto; acota el costo de abuso contra la relación con Kushki. */
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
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
    // hay nada contra qué validarlo ni que reservar.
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

      // Idempotencia del cobro (pagos/kushki): reserva el intento ANTES
      // de llamar a Kushki — un doble submit/retry de red para la misma
      // reserva recibe 409 acá, nunca llega a generar un segundo cargo
      // real. Deja pasar el ConflictException sin envolverlo (el catch
      // de abajo solo swallowea NotFoundException).
      await this.reservasService.reservarIntentoDeCobro(reserva.id);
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
   *
   * **Dedup + auditoría (arquitectura/observabilidad-pagos):** antes de
   * aplicar cualquier transición, se intenta registrar el evento en
   * `WebhookEvento`. Si ya existe una fila para este mismo
   * `(proveedor, ticketNumber, evento)` — Kushki reintenta la entrega si
   * no recibe 200 — es una entrega repetida de un webhook ya procesado:
   * se responde 200 sin reaplicar la transición ni repetir el efecto
   * secundario (ej. no se reenvía el email de confirmación). El registro
   * se hace ANTES de aplicar la transición a propósito — es lo que hace
   * el dedup atómico (dos entregas casi simultáneas del mismo webhook no
   * pueden colarse las dos, la restricción única de la tabla lo impide),
   * no un `SELECT` previo que tendría la misma carrera que se evita en
   * el resto de este plan.
   */
  /** arquitectura/rate-limiting — más generoso que `charge`/`login`
   * porque Kushki reintenta entregas legítimas; igual acota un intento
   * de adivinar `KUSHKI_WEBHOOK_HEADER_SECRET` por fuerza bruta (el
   * `timingSafeEqual` de `verifyWebhookHeader` evita timing attacks, no
   * ataques de volumen). */
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @Post('webhook')
  @HttpCode(200)
  async handleWebhook(
    @Body() body: unknown,
    @Headers('x-hacienda-webhook-secret') webhookSecret: string | undefined,
  ) {
    if (!this.kushkiService.verifyWebhookHeader(webhookSecret)) {
      // Se audita igual (sin dedup real si no hay ticketNumber confiable
      // — ver nota de WebhookEvento en schema.prisma) para poder detectar
      // un patrón de intentos con secreto incorrecto.
      await this.registrarWebhookSinDedup(body, 'invalido');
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
    const nombreEvento = evento.event ?? 'desconocido';

    const registro = await this.intentarRegistrarWebhook({
      evento: nombreEvento,
      ticketNumber: evento.ticketNumber,
      reservaId,
      payload: body,
    });
    if (!registro) {
      this.logger.log(`Webhook duplicado ignorado: ${nombreEvento}/${evento.ticketNumber}`);
      return { received: true };
    }

    if (!reservaId) {
      this.logger.warn('Webhook sin metadata.reservaId — no se aplica ninguna transición.');
      await this.marcarResultadoWebhook(registro.id, 'error');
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
      await this.marcarResultadoWebhook(registro.id, 'aplicado');
    } catch (error) {
      // Kushki reintenta si no responde 200 — se loguea el fallo interno
      // pero igual se confirma la recepción para no generar una tormenta
      // de reintentos por un problema de nuestro lado. A diferencia de
      // antes, el fallo ya no muere solo en este log — queda en
      // WebhookEvento.resultado, consultable sin depender de que el log
      // del contenedor todavía exista.
      this.logger.error(`Error aplicando la transición del webhook: ${String(error)}`);
      await this.marcarResultadoWebhook(registro.id, 'error');
      // arquitectura/operacion-produccion (auditoría 2026-09-14): antes
      // este fallo solo quedaba consultable en WebhookEvento — nadie se
      // enteraba activamente. No debe poder tumbar la respuesta 200 a
      // Kushki (ya se decidió confirmar la recepción para no generar una
      // tormenta de reintentos), así que un fallo de envío de este correo
      // solo se loguea.
      await this.confirmacionEmail
        .notificarErrorWebhook(
          `Webhook '${nombreEvento}' (ticket ${evento.ticketNumber ?? 'sin ticketNumber'}) de la reserva ` +
            `${reservaId} falló: ${String(error)}`,
        )
        .catch((emailError) =>
          this.logger.error(`No se pudo enviar la alerta de webhook fallido: ${String(emailError)}`),
        );
    }

    return { received: true };
  }

  /**
   * Intenta reservar la fila de auditoría/dedup para este webhook. `null`
   * si ya existe una fila para el mismo `(proveedor, ticketNumber, evento)`
   * — entrega duplicada, ver `handleWebhook`.
   */
  private async intentarRegistrarWebhook(datos: {
    evento: string;
    ticketNumber: string | undefined;
    reservaId: string | undefined;
    payload: unknown;
  }): Promise<{ id: string } | null> {
    try {
      return await this.prisma.webhookEvento.create({
        data: {
          proveedor: 'kushki',
          evento: datos.evento,
          ticketNumber: datos.ticketNumber,
          reservaId: datos.reservaId,
          payloadCrudo: datos.payload as Prisma.InputJsonValue,
          resultado: 'procesando',
        },
        select: { id: true },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        // Entrega repetida: no puede tener su propia fila (el `@@unique`
        // lo impide a propósito), pero que haya ocurrido no debe
        // perderse — se cuenta sobre la fila original en vez de
        // fallar.
        await this.prisma.webhookEvento.updateMany({
          where: { proveedor: 'kushki', ticketNumber: datos.ticketNumber, evento: datos.evento },
          data: { vecesRecibido: { increment: 1 } },
        });
        return null;
      }
      throw error;
    }
  }

  private async marcarResultadoWebhook(id: string, resultado: ResultadoWebhook): Promise<void> {
    await this.prisma.webhookEvento.update({ where: { id }, data: { resultado } });
  }

  /** Auditoría de un webhook que ni siquiera pasó la verificación del
   * header — no hay `registro.id` que actualizar después, se escribe
   * completo de una vez. Un choque de `@@unique` acá (mismo payload
   * reenviado con el mismo secreto incorrecto) no es un error real —
   * mismo tratamiento que una entrega duplicada legítima: se cuenta en
   * `vecesRecibido` en vez de fallar. */
  private async registrarWebhookSinDedup(body: unknown, resultado: ResultadoWebhook): Promise<void> {
    const evento = body as { event?: string; ticketNumber?: string; metadata?: { reservaId?: string } };
    const nombreEvento = evento?.event ?? 'desconocido';
    try {
      await this.prisma.webhookEvento.create({
        data: {
          proveedor: 'kushki',
          evento: nombreEvento,
          ticketNumber: evento?.ticketNumber,
          reservaId: evento?.metadata?.reservaId,
          payloadCrudo: (body ?? null) as Prisma.InputJsonValue,
          resultado,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        await this.prisma.webhookEvento.updateMany({
          where: { proveedor: 'kushki', ticketNumber: evento?.ticketNumber, evento: nombreEvento },
          data: { vecesRecibido: { increment: 1 } },
        });
        return;
      }
      throw error;
    }
  }
}
