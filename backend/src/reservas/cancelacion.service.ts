// @spec-anchor: pagos/cancelacion-y-reembolsos
// @spec-anchor: pagos/fsm-reserva
import { BadRequestException, ConflictException, Injectable, Logger } from '@nestjs/common';
import { StrapiService, type PoliticaCancelacionCms } from '../cms/strapi.service.js';
import { KushkiService } from '../payments/kushki/kushki.service.js';
import { ReservasService } from './reservas.service.js';
import type { ReservaModel as Reserva } from '../generated/prisma/models.js';

/**
 * Cancelaciones y reembolsos (POL-001..007). No duplica la lectura/escritura
 * de la Reserva ni la construcción de contexto/efectos de la FSM — reutiliza
 * `ReservasService.aplicarTransicion` (mismo mecanismo que usan los webhooks
 * de pago), así que sigue siendo cierto que `reserva.fsm.ts` es el único
 * lugar donde se decide el `estado` (criterio de aceptación de
 * pagos/fsm-reserva).
 */
@Injectable()
export class CancelacionService {
  private readonly logger = new Logger(CancelacionService.name);

  constructor(
    private readonly reservasService: ReservasService,
    private readonly strapi: StrapiService,
    private readonly kushki: KushkiService,
  ) {}

  /**
   * POL-001..004 — cancelación iniciada por el cliente. Si la reserva
   * todavía no tiene un pago confirmado (`PENDIENTE_PAGO`/
   * `PENDIENTE_VERIFICACION`), es sin cargo (POL-004) sin importar la
   * fecha. Si ya está `CONFIRMADA`, el % de reembolso depende de cuánta
   * anticipación hay, según `PoliticaCancelacion.plazos_horas` (Strapi,
   * leído en tiempo de ejecución — nunca hardcodeado).
   */
  async cancelarPorCliente(reservaId: string, clienteEmail: string): Promise<Reserva> {
    const reserva = await this.reservasService.obtenerPorId(reservaId);
    if (reserva.clienteEmail.toLowerCase() !== clienteEmail.toLowerCase()) {
      // Mismo mensaje que "no encontrada" — ver GET /reservas/:id/buscar.
      throw new BadRequestException('El correo no coincide con el de la reserva');
    }

    if (reserva.estado === 'PENDIENTE_PAGO' || reserva.estado === 'PENDIENTE_VERIFICACION') {
      return this.reservasService.aplicarTransicion(reserva, 'CLIENTE_CANCELA', {
        motivoCancelacion: 'CLIENTE_CANCELA',
        porcentajeReembolso: 0,
      });
    }

    const politica = await this.obtenerPoliticaOFallback();
    const horasHastaExperiencia = (reserva.fecha.getTime() - Date.now()) / (60 * 60 * 1000);
    const porcentaje = this.calcularPorcentajeReembolso(horasHastaExperiencia, politica);

    try {
      return await this.reservasService.aplicarTransicion(
        reserva,
        'CLIENTE_CANCELA',
        { motivoCancelacion: 'CLIENTE_CANCELA', porcentajeReembolso: porcentaje },
        { umbralReembolsoParcialHoras: politica.reembolsoParcialHoras },
      );
    } catch (error) {
      this.relanzarErrorDeTransicion(error);
    }
  }

  /**
   * POL-005 — Hacienda cancela (fuerza mayor, clima, cupo mínimo no
   * alcanzado): reembolso 100% **u oferta de reprogramación a elección
   * del cliente**. La reprogramación no está implementada — no existe un
   * flujo de "mover la reserva a otra fecha" en ningún spec todavía —
   * así que este método siempre aplica el reembolso 100%.
   */
  async cancelarPorHacienda(reservaId: string): Promise<Reserva> {
    const reserva = await this.reservasService.obtenerPorId(reservaId);
    try {
      return await this.reservasService.aplicarTransicion(reserva, 'HACIENDA_CANCELA', {
        motivoCancelacion: 'HACIENDA_CANCELA',
        porcentajeReembolso: 100,
      });
    } catch (error) {
      this.relanzarErrorDeTransicion(error);
    }
  }

  /**
   * POL-006/007 — ejecuta el reembolso ya calculado (`porcentajeReembolso`)
   * sobre una reserva en `REEMBOLSO_PENDIENTE`. Kushki: reembolso real vía
   * su API de reembolsos. Transferencia: **manual** (POL-007 lo dice
   * explícitamente) — no hay ninguna API de la cuenta bancaria del
   * comercio a la que llamar; el Gestor de Reservas lo hace desde su
   * banco y solo confirma acá que ya se hizo.
   */
  async procesarReembolso(reservaId: string): Promise<Reserva> {
    const reserva = await this.reservasService.obtenerPorId(reservaId);
    if (reserva.porcentajeReembolso === null) {
      throw new BadRequestException(
        'Esta reserva no tiene un porcentaje de reembolso calculado — no viene de cancelarPorCliente/cancelarPorHacienda.',
      );
    }

    const montoReembolsoCentavos = Math.round(
      (reserva.montoCentavos * reserva.porcentajeReembolso) / 100,
    );

    if (reserva.metodoPago === 'KUSHKI') {
      if (!reserva.kushkiTicketNumber) {
        throw new BadRequestException('La reserva no tiene un ticketNumber de Kushki para reembolsar.');
      }
      const esParcial = reserva.porcentajeReembolso < 100;
      const resultado = await this.kushki.refund(
        reserva.kushkiTicketNumber,
        esParcial ? montoReembolsoCentavos : undefined,
      );
      if (!resultado.approved) {
        throw new BadRequestException(
          `Kushki rechazó el reembolso: ${resultado.responseCode} ${resultado.responseText}`,
        );
      }
    } else {
      // POL-007 — manual, no automatizable.
      this.logger.warn(
        `Reembolso de transferencia para la reserva ${reservaId}: ` +
          `$${(montoReembolsoCentavos / 100).toFixed(2)} a procesar manualmente por el Gestor de Reservas.`,
      );
    }

    try {
      return await this.reservasService.aplicarTransicion(reserva, 'REEMBOLSO_PROCESADO', {});
    } catch (error) {
      this.relanzarErrorDeTransicion(error);
    }
  }

  private calcularPorcentajeReembolso(
    horasHastaExperiencia: number,
    politica: PoliticaCancelacionCms,
  ): number {
    if (horasHastaExperiencia >= politica.reembolsoCompletoHoras) return 100; // POL-001
    if (horasHastaExperiencia >= politica.reembolsoParcialHoras) {
      return politica.reembolsoParcialPorcentaje; // POL-002
    }
    return 0; // POL-003
  }

  /**
   * pagos/fsm-reserva — `aplicarTransicion` puede lanzar dos cosas muy
   * distintas: un `Error` plano de la FSM (transición inválida/guardia no
   * satisfecha, ej. la reserva ya no está en el estado que este método
   * asumía) — eso sí es un 400, la request no tenía sentido — o un
   * `ConflictException` (409, carrera real detectada por el optimistic
   * locking) — eso NO es un 400, es "reintenta", y degradarlo perdería
   * esa distinción para quien llama.
   */
  private relanzarErrorDeTransicion(error: unknown): never {
    if (error instanceof ConflictException) throw error;
    throw new BadRequestException((error as Error).message);
  }

  private async obtenerPoliticaOFallback(): Promise<PoliticaCancelacionCms> {
    const politica = await this.strapi.getPoliticaCancelacion();
    if (politica) return politica;
    // Mismos valores por defecto que trae el componente en Strapi (ver
    // cms/src/components/compartido/plazos-cancelacion.json) — para no
    // bloquear cancelaciones si el CMS está caído o la política no se
    // publicó todavía.
    this.logger.warn(
      'PoliticaCancelacion no disponible en Strapi — usando valores por defecto (72h/100%, 24h/50%).',
    );
    return {
      reembolsoCompletoHoras: 72,
      reembolsoParcialHoras: 24,
      reembolsoParcialPorcentaje: 50,
      verificacionSlaHorasHabiles: 24,
    };
  }
}
