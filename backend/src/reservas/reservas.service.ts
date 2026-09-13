// @spec-anchor: funcionales/motor-reservas
// @spec-anchor: pagos/fsm-reserva
import { ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CapacidadCms, StrapiService } from '../cms/strapi.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CrearReservaDto } from './dto/crear-reserva.dto.js';
import { ConfirmacionEmailService } from './email/confirmacion-email.service.js';
import { efectosPorDefecto, transicionar } from './reserva.fsm.js';
import type { EfectosReserva, ReservaContext, ReservaEstado } from './reserva.types.js';
import type { ReservaModel as Reserva } from '../generated/prisma/models.js';

/** Estados en los que una reserva sigue "ocupando" un cupo de la
 * capacidad total — todo lo demás (rechazada, cancelada, expirada,
 * reembolsada, no-show) lo libera. */
const ESTADOS_QUE_OCUPAN_CUPO: ReservaEstado[] = [
  'INICIADA',
  'PENDIENTE_PAGO',
  'PENDIENTE_VERIFICACION',
  'CONFIRMADA',
  'COMPLETADA',
];

export interface DisponibilidadResultado {
  disponible: boolean;
  cuposRestantes: number;
}

@Injectable()
export class ReservasService {
  private readonly logger = new Logger(ReservasService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly strapi: StrapiService,
    private readonly confirmacionEmail: ConfirmacionEmailService,
  ) {}

  /**
   * RF-007 — Verificación de disponibilidad en tiempo real. `fecha` se
   * compara por igualdad exacta (fecha+hora): no existe todavía un
   * content type de "horarios/slots" en Strapi — cada experiencia/evento
   * se reserva para un instante puntual que el cliente elige libremente.
   */
  async verificarDisponibilidad(params: {
    experienciaId?: string;
    eventoId?: string;
    fecha: Date;
    personas: number;
  }): Promise<DisponibilidadResultado> {
    const cms = await this.obtenerCmsOFallar(params);
    return this.calcularDisponibilidad(params, cms);
  }

  /**
   * RF-007 — Crea la reserva (INICIADA) y de inmediato aplica la
   * transición de método de pago (PENDIENTE_PAGO) — el formulario de
   * reserva es un único submit con el método de pago ya elegido (el
   * criterio de aceptación "sin método de pago no se permite avanzar" ya
   * lo garantiza `validarCrearReservaDto`, campo requerido).
   *
   * El monto se calcula acá (precio de Strapi × personas), nunca a partir
   * de lo que mande el cliente.
   */
  async crear(dto: CrearReservaDto): Promise<Reserva> {
    const fecha = new Date(dto.fecha);
    const cms = await this.obtenerCmsOFallar(dto);

    const disponibilidad = await this.calcularDisponibilidad(
      { experienciaId: dto.experienciaId, eventoId: dto.eventoId, fecha, personas: dto.personas },
      cms,
    );
    if (!disponibilidad.disponible) {
      throw new ConflictException(
        `No hay cupo para esa fecha (quedan ${disponibilidad.cuposRestantes}). Prueba con otra fecha u horario.`,
      );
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

    return this.aplicarTransicion(
      reserva,
      dto.metodoPago === 'kushki' ? 'SELECCIONAR_PAGO_KUSHKI' : 'SELECCIONAR_TRANSFERENCIA',
      { metodoPago: dto.metodoPago === 'kushki' ? 'KUSHKI' : 'TRANSFERENCIA' },
    );
  }

  async obtenerPorId(id: string): Promise<Reserva> {
    return this.obtenerOFallar(id);
  }

  /**
   * pagos/kushki — reserva el "derecho" a intentar un cobro para esta
   * Reserva, ANTES de golpear la API de Kushki. Reutiliza el mismo campo
   * `version` que `aplicarTransicion` (pagos/fsm-reserva) como un mutex
   * barato: el `updateMany` de abajo solo afecta 1 fila si la reserva
   * sigue `PENDIENTE_PAGO` y nadie más reclamó esta misma `version`
   * todavía — un segundo request concurrente para la misma reserva
   * recibe `ConflictException` sin llegar a generar un cargo real.
   *
   * A propósito no aplica ninguna transición de la FSM (`estado` no
   * cambia acá, solo `version`) — un cargo rechazado por Kushki deja la
   * reserva en `PENDIENTE_PAGO` hasta que el webhook confirme el
   * resultado final (o nunca llegue, si Kushki lo rechazó de forma
   * síncrona), así que un reintento legítimo sigue funcionando: sale de
   * una lectura fresca con la `version` ya incrementada por el intento
   * anterior.
   */
  async reservarIntentoDeCobro(reservaId: string): Promise<void> {
    const reserva = await this.obtenerOFallar(reservaId);
    const resultado = await this.prisma.reserva.updateMany({
      where: { id: reservaId, estado: 'PENDIENTE_PAGO', version: reserva.version },
      data: { version: { increment: 1 } },
    });
    if (resultado.count === 0) {
      throw new ConflictException(
        `La reserva ${reservaId} no admite un nuevo intento de cobro ahora mismo ` +
          '(ya no está pendiente de pago, o ya hay otro cobro en curso).',
      );
    }
  }

  /**
   * RF-007 — Listar todas las reservas para el panel de staff.
   */
  async listar(): Promise<Reserva[]> {
    return this.prisma.reserva.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  /** PAG-002 (webhook de Kushki) — aprueba el pago. */
  async marcarPagoAprobado(id: string, kushkiTicketNumber?: string): Promise<Reserva> {
    const reserva = await this.obtenerOFallar(id);
    return this.aplicarTransicion(reserva, 'PAGO_APROBADO', { kushkiTicketNumber });
  }

  /** PAG-002 (webhook de Kushki) — rechaza el pago. */
  async marcarPagoRechazado(id: string): Promise<Reserva> {
    const reserva = await this.obtenerOFallar(id);
    return this.aplicarTransicion(reserva, 'PAGO_RECHAZADO', {});
  }

  /** PAG-006 (subida de comprobante) — pasa a PENDIENTE_VERIFICACION. */
  async marcarComprobanteSubido(id: string, comprobanteArchivo: string): Promise<Reserva> {
    const reserva = await this.obtenerOFallar(id);
    return this.aplicarTransicion(reserva, 'COMPROBANTE_SUBIDO', { comprobanteArchivo });
  }

  /** PAG-007 — acción manual del Gestor de Reservas. */
  async verificarComprobante(id: string, aprobado: boolean): Promise<Reserva> {
    const reserva = await this.obtenerOFallar(id);
    return this.aplicarTransicion(
      reserva,
      aprobado ? 'COMPROBANTE_VERIFICADO' : 'COMPROBANTE_RECHAZADO',
      {},
    );
  }

  /**
   * PAG-008 / fsm-reserva — vence reservas sin acción a tiempo. El plazo
   * de `PENDIENTE_VERIFICACION` sale de `PoliticaCancelacion.plazos_horas`
   * en Strapi (`verificacion_sla_horas_habiles`, criterio de aceptación:
   * no hardcodear estos valores) y se trata como horas de reloj corrido,
   * no horas hábiles — no hay calendario de días/horas hábiles
   * implementado todavía. El plazo de `PENDIENTE_PAGO` (48h) no está en
   * ningún campo del CMS — es una constante fija del spec, no de
   * negocio — así que se mantiene hardcodeado.
   */
  @Cron(CronExpression.EVERY_HOUR)
  async expirarReservasVencidas(): Promise<void> {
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
      try {
        await this.aplicarTransicion(reserva, 'TIEMPO_EXPIRADO', {});
      } catch (error) {
        // pagos/fsm-reserva: una carrera puntual con una acción de staff
        // sobre esta misma reserva (ej. se verificó el comprobante justo
        // en este instante) no debe abortar el resto del batch — la
        // próxima corrida horaria la vuelve a evaluar si sigue vencida.
        if (error instanceof ConflictException) {
          this.logger.warn(`Expiración de ${reserva.id} saltada por carrera: ${error.message}`);
          continue;
        }
        throw error;
      }
    }
  }

  private async obtenerCmsOFallar(params: {
    experienciaId?: string;
    eventoId?: string;
  }): Promise<CapacidadCms> {
    const cms = params.experienciaId
      ? await this.strapi.getCapacidadExperiencia(params.experienciaId)
      : await this.strapi.getCapacidadEvento(params.eventoId!);
    if (!cms) {
      throw new NotFoundException('Experiencia/Evento no encontrado en el CMS');
    }
    return cms;
  }

  private async calcularDisponibilidad(
    params: { experienciaId?: string; eventoId?: string; fecha: Date; personas: number },
    cms: CapacidadCms,
  ): Promise<DisponibilidadResultado> {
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

  private async obtenerOFallar(id: string): Promise<Reserva> {
    const reserva = await this.prisma.reserva.findUnique({ where: { id } });
    if (!reserva) throw new NotFoundException(`Reserva ${id} no encontrada`);
    return reserva;
  }

  /**
   * Aplica la transición de la FSM y persiste el resultado en una sola
   * operación — ningún otro lugar del código debe mutar `estado` a mano
   * (criterio de aceptación de pagos/fsm-reserva). Pública porque
   * `CancelacionService` (pagos/cancelacion-y-reembolsos) también la usa
   * — evita reimplementar la construcción de contexto/efectos ahí.
   *
   * **Optimistic locking (pagos/fsm-reserva):** `reserva` siempre debe
   * venir de una lectura reciente (ver `obtenerOFallar`) — el `version`
   * de esa lectura es lo que protege contra dos llamadas concurrentes
   * pisándose (ej. un webhook duplicado de Kushki llegando casi al mismo
   * tiempo que el cron de expiración). Si la fila cambió entre la
   * lectura y esta escritura, `count` da 0: si el estado actual ya es el
   * que queríamos, es un reintento benigno (no-op); si no, es una
   * carrera real y se lanza `ConflictException` — nunca se sobrescribe
   * un cambio concurrente en silencio.
   *
   * @param ctxOverrides - Para datos que no vienen de la propia Reserva,
   *   como el umbral de reembolso parcial (viene de Strapi, lo resuelve
   *   quien llame — ver `CancelacionService`).
   */
  async aplicarTransicion(
    reserva: Reserva,
    evento: Parameters<typeof transicionar>[1],
    datosAdicionales: Partial<
      Pick<
        Reserva,
        | 'metodoPago'
        | 'kushkiTicketNumber'
        | 'comprobanteArchivo'
        | 'motivoCancelacion'
        | 'porcentajeReembolso'
      >
    >,
    ctxOverrides: Partial<ReservaContext> = {},
  ): Promise<Reserva> {
    const reservaConDatos = { ...reserva, ...datosAdicionales };
    const nuevoEstado = transicionar(
      reserva.estado,
      evento,
      { ...this.construirContexto(reservaConDatos), ...ctxOverrides },
      this.construirEfectos(reservaConDatos),
    );

    const resultado = await this.prisma.reserva.updateMany({
      where: { id: reserva.id, version: reserva.version },
      data: { estado: nuevoEstado, version: { increment: 1 }, ...datosAdicionales },
    });

    if (resultado.count === 0) {
      const actual = await this.obtenerOFallar(reserva.id);
      if (actual.estado === nuevoEstado) {
        // Alguien más ya aplicó exactamente esta transición (ej. un
        // reintento de webhook) — mismo resultado, no es un error.
        this.logger.log(
          `Transición ${reserva.estado}+${evento} para ${reserva.id} ya estaba aplicada (reintento benigno).`,
        );
        return actual;
      }
      throw new ConflictException(
        `La reserva ${reserva.id} cambió mientras se procesaba (version esperada ${reserva.version}, ` +
          `estado actual ${actual.estado}) — reintentar sobre el estado actual.`,
      );
    }

    return this.obtenerOFallar(reserva.id);
  }

  private construirContexto(reserva: Reserva): ReservaContext {
    return {
      metodoPago: reserva.metodoPago ? (reserva.metodoPago.toLowerCase() as 'kushki' | 'transferencia') : null,
      horasHastaExperiencia: (reserva.fecha.getTime() - Date.now()) / (60 * 60 * 1000),
      asistenciaRegistrada: reserva.asistenciaRegistrada ?? undefined,
    };
  }

  private construirEfectos(reserva: Reserva): EfectosReserva {
    return {
      ...efectosPorDefecto,
      enviarConfirmacion: () =>
        this.confirmacionEmail.enviarConfirmacion({
          id: reserva.id,
          clienteNombre: reserva.clienteNombre,
          clienteEmail: reserva.clienteEmail,
          fecha: reserva.fecha,
          personas: reserva.personas,
          montoCentavos: reserva.montoCentavos,
        }),
      notificarClienteRechazo: () =>
        this.confirmacionEmail.notificarRechazo(
          reserva,
          'El comprobante de transferencia fue rechazado por el equipo de reservas.',
        ),
      notificarGestorReservas: () =>
        this.confirmacionEmail.notificarGestorNuevoComprobante(reserva.id),
    };
  }
}
