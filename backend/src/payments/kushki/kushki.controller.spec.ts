// @spec-anchor: pagos/kushki
// @spec-anchor: arquitectura/observabilidad-pagos
import { ConflictException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Prisma } from '../../generated/prisma/client.js';
import { KushkiController } from './kushki.controller.js';

/** Fakes mínimos — solo lo que `createCharge`/`handleWebhook` tocan. */
function crearReservasServiceFalso(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    obtenerPorId: vi.fn(async (id: string) => ({
      id,
      montoCentavos: 10000,
      estado: 'PENDIENTE_PAGO',
      version: 1,
    })),
    reservarIntentoDeCobro: vi.fn(async () => undefined),
    marcarPagoAprobado: vi.fn(async () => undefined),
    marcarPagoRechazado: vi.fn(async () => undefined),
    ...overrides,
  };
}

function crearKushkiServiceFalso(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    createCharge: vi.fn(async () => ({ approved: true, ticketNumber: 'TCK-1' })),
    verifyWebhookHeader: vi.fn(() => true),
    ...overrides,
  };
}

/** auditoría 2026-09-14 (arquitectura/operacion-produccion) — fake mínimo
 * de la dependencia nueva del controller, solo el método que usa. */
function crearConfirmacionEmailFalso(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    notificarErrorWebhook: vi.fn(async () => undefined),
    ...overrides,
  };
}

/** Fake in-memory de `prisma.webhookEvento` — respeta el mismo
 * `@@unique([proveedor, ticketNumber, evento])` que Postgres: un `create`
 * que choca con una fila existente para esa combinación lanza el mismo
 * error (`code: 'P2002'`) que lanzaría Prisma de verdad, para poder
 * probar el dedup sin una base de datos real. */
function crearPrismaFalso() {
  const filas = new Map<string, any>();
  let contador = 0;

  return {
    webhookEvento: {
      create: vi.fn(async ({ data }: any) => {
        const clave = `${data.proveedor}::${data.ticketNumber ?? null}::${data.evento}`;
        if (data.ticketNumber != null && filas.has(clave)) {
          // Misma clase de error que lanzaría Prisma de verdad — el
          // código de producción hace `instanceof Prisma.PrismaClientKnownRequestError`.
          throw new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
            code: 'P2002',
            clientVersion: 'test',
          });
        }
        const id = `webhook-${++contador}`;
        const fila = { id, vecesRecibido: 1, ...data };
        filas.set(clave, fila);
        filas.set(id, fila);
        return { id };
      }),
      update: vi.fn(async ({ where: { id }, data }: any) => {
        Object.assign(filas.get(id), data);
      }),
      updateMany: vi.fn(async ({ where, data }: any) => {
        const clave = `${where.proveedor}::${where.ticketNumber ?? null}::${where.evento}`;
        const fila = filas.get(clave);
        if (!fila) return { count: 0 };
        if (data.vecesRecibido && 'increment' in data.vecesRecibido) {
          fila.vecesRecibido += data.vecesRecibido.increment;
        }
        return { count: 1 };
      }),
    },
    _filas: filas,
  };
}

describe('KushkiController — idempotencia del cobro (pagos/kushki)', () => {
  let kushkiService: ReturnType<typeof crearKushkiServiceFalso>;
  let prisma: ReturnType<typeof crearPrismaFalso>;

  beforeEach(() => {
    kushkiService = crearKushkiServiceFalso();
    prisma = crearPrismaFalso();
  });

  it('reserva el intento de cobro ANTES de llamar a Kushki cuando la reserva existe', async () => {
    const reservasService = crearReservasServiceFalso();
    const controller = new KushkiController(
      kushkiService as any,
      reservasService as any,
      prisma as any,
      crearConfirmacionEmailFalso() as any,
    );

    await controller.createCharge({ token: 'tok', amountCents: 10000, reservaId: 'r-1' });

    expect(reservasService.reservarIntentoDeCobro).toHaveBeenCalledWith('r-1');
    // El orden importa: reservar el intento antes de golpear la API real.
    const ordenReservar = reservasService.reservarIntentoDeCobro.mock.invocationCallOrder[0];
    const ordenCobrar = kushkiService.createCharge.mock.invocationCallOrder[0];
    expect(ordenReservar).toBeLessThan(ordenCobrar);
  });

  it('un segundo intento concurrente para la misma reserva recibe 409 y NUNCA llega a llamar a Kushki (no hay doble cobro real)', async () => {
    const reservasService = crearReservasServiceFalso({
      reservarIntentoDeCobro: vi.fn(async () => {
        throw new ConflictException('La reserva r-1 no admite un nuevo intento de cobro ahora mismo.');
      }),
    });
    const controller = new KushkiController(
      kushkiService as any,
      reservasService as any,
      prisma as any,
      crearConfirmacionEmailFalso() as any,
    );

    await expect(
      controller.createCharge({ token: 'tok', amountCents: 10000, reservaId: 'r-1' }),
    ).rejects.toThrow(ConflictException);

    expect(kushkiService.createCharge).not.toHaveBeenCalled();
  });

  it('la página de prueba manual (reservaId sin Reserva real) sigue funcionando sin reservar ningún intento', async () => {
    const reservasService = crearReservasServiceFalso({
      obtenerPorId: vi.fn(async () => {
        throw new NotFoundException('Reserva no encontrada');
      }),
    });
    const controller = new KushkiController(
      kushkiService as any,
      reservasService as any,
      prisma as any,
      crearConfirmacionEmailFalso() as any,
    );

    const resultado = await controller.createCharge({
      token: 'tok',
      amountCents: 5000,
      reservaId: 'prueba-manual',
    });

    expect(resultado.approved).toBe(true);
    expect(reservasService.reservarIntentoDeCobro).not.toHaveBeenCalled();
    // Sin Reserva real contra qué validar, se usa el monto que mandó el cliente.
    expect(kushkiService.createCharge).toHaveBeenCalledWith(
      expect.objectContaining({ amountCents: 5000 }),
    );
  });
});

describe('KushkiController.handleWebhook — dedup y auditoría (pagos/kushki, arquitectura/observabilidad-pagos)', () => {
  let kushkiService: ReturnType<typeof crearKushkiServiceFalso>;
  let reservasService: ReturnType<typeof crearReservasServiceFalso>;
  let prisma: ReturnType<typeof crearPrismaFalso>;
  let confirmacionEmail: ReturnType<typeof crearConfirmacionEmailFalso>;
  let controller: KushkiController;

  const payloadAprobado = {
    event: 'approvedTransaction',
    ticketNumber: 'TCK-1',
    metadata: { reservaId: 'r-1' },
  };

  beforeEach(() => {
    kushkiService = crearKushkiServiceFalso();
    reservasService = crearReservasServiceFalso();
    prisma = crearPrismaFalso();
    confirmacionEmail = crearConfirmacionEmailFalso();
    controller = new KushkiController(
      kushkiService as any,
      reservasService as any,
      prisma as any,
      confirmacionEmail as any,
    );
  });

  it('rechaza sin aplicar nada si el header no autentica, y lo audita como "invalido"', async () => {
    kushkiService.verifyWebhookHeader.mockReturnValue(false);

    await expect(controller.handleWebhook(payloadAprobado, 'secreto-incorrecto')).rejects.toThrow(
      'Webhook no autenticado',
    );

    expect(reservasService.marcarPagoAprobado).not.toHaveBeenCalled();
    const auditado = [...prisma._filas.values()].find((f) => f.ticketNumber === 'TCK-1');
    expect(auditado.resultado).toBe('invalido');
  });

  it('aplica la transición una vez y marca el registro como "aplicado"', async () => {
    await controller.handleWebhook(payloadAprobado, 'secreto-correcto');

    expect(reservasService.marcarPagoAprobado).toHaveBeenCalledWith('r-1', 'TCK-1');
    const auditado = [...prisma._filas.values()].find((f) => f.ticketNumber === 'TCK-1');
    expect(auditado.resultado).toBe('aplicado');
  });

  it('una entrega duplicada del mismo webhook (mismo ticketNumber+evento) no reaplica la transición, y queda contada en vecesRecibido', async () => {
    await controller.handleWebhook(payloadAprobado, 'secreto-correcto');
    reservasService.marcarPagoAprobado.mockClear();

    // Kushki reintenta la entrega — mismo payload exacto.
    const resultado = await controller.handleWebhook(payloadAprobado, 'secreto-correcto');

    expect(resultado).toEqual({ received: true });
    expect(reservasService.marcarPagoAprobado).not.toHaveBeenCalled();
    const auditado = [...prisma._filas.values()].find((f) => f.ticketNumber === 'TCK-1');
    expect(auditado.vecesRecibido).toBe(2);
    // El resultado de la primera entrega no se pierde ni se sobrescribe.
    expect(auditado.resultado).toBe('aplicado');
  });

  it('si aplicar la transición falla, el registro queda marcado "error" (no muere solo en el log)', async () => {
    reservasService.marcarPagoAprobado.mockRejectedValueOnce(new Error('boom'));

    await controller.handleWebhook(payloadAprobado, 'secreto-correcto');

    const auditado = [...prisma._filas.values()].find((f) => f.ticketNumber === 'TCK-1');
    expect(auditado.resultado).toBe('error');
  });

  it('si aplicar la transición falla, se dispara una alerta por correo (arquitectura/operacion-produccion)', async () => {
    reservasService.marcarPagoAprobado.mockRejectedValueOnce(new Error('boom'));

    await controller.handleWebhook(payloadAprobado, 'secreto-correcto');

    expect(confirmacionEmail.notificarErrorWebhook).toHaveBeenCalledOnce();
    expect(confirmacionEmail.notificarErrorWebhook.mock.calls[0][0]).toContain('r-1');
  });

  it('un fallo al enviar la alerta no tumba la respuesta del webhook (Kushki no debe reintentar por esto)', async () => {
    reservasService.marcarPagoAprobado.mockRejectedValueOnce(new Error('boom'));
    confirmacionEmail.notificarErrorWebhook.mockRejectedValueOnce(new Error('SMTP caído'));

    const resultado = await controller.handleWebhook(payloadAprobado, 'secreto-correcto');

    expect(resultado).toEqual({ received: true });
  });

  it('una transición aplicada correctamente NO dispara la alerta de error', async () => {
    await controller.handleWebhook(payloadAprobado, 'secreto-correcto');

    expect(confirmacionEmail.notificarErrorWebhook).not.toHaveBeenCalled();
  });

  it('un webhook sin metadata.reservaId no aplica nada y queda auditado como "error"', async () => {
    await controller.handleWebhook(
      { event: 'approvedTransaction', ticketNumber: 'TCK-9' },
      'secreto-correcto',
    );

    expect(reservasService.marcarPagoAprobado).not.toHaveBeenCalled();
    const auditado = [...prisma._filas.values()].find((f) => f.ticketNumber === 'TCK-9');
    expect(auditado.resultado).toBe('error');
  });
});
