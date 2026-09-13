// @spec-anchor: pagos/cancelacion-y-reembolsos
import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PoliticaCancelacionCms } from '../cms/strapi.service.js';
import type { KushkiChargeResult } from '../payments/kushki/kushki.service.js';
import { CancelacionService } from './cancelacion.service.js';
import { ReservasService } from './reservas.service.js';

/** Mismo fake in-memory de Prisma que reservas.service.spec.ts (solo lo
 * que `ReservasService.aplicarTransicion`/`obtenerPorId` necesitan). */
function crearPrismaFalso() {
  const filas = new Map<string, any>();
  return {
    reserva: {
      findUnique: vi.fn(async ({ where: { id } }: any) => filas.get(id) ?? null),
      update: vi.fn(async ({ where: { id }, data }: any) => {
        const fila = { ...filas.get(id), ...data, updatedAt: new Date() };
        filas.set(id, fila);
        return fila;
      }),
      /** pagos/fsm-reserva — optimistic locking, mismo fake que
       * reservas.service.spec.ts. */
      updateMany: vi.fn(async ({ where, data }: any) => {
        const fila = filas.get(where.id);
        if (!fila) return { count: 0 };
        for (const [clave, valor] of Object.entries(where)) {
          if (clave === 'id') continue;
          if (fila[clave] !== valor) return { count: 0 };
        }
        const { version: incremento, ...resto } = data;
        Object.assign(fila, resto, { updatedAt: new Date() });
        if (incremento && typeof incremento === 'object' && 'increment' in incremento) {
          fila.version += incremento.increment;
        }
        return { count: 1 };
      }),
    },
    _sembrar(fila: Record<string, unknown>) {
      filas.set(fila.id as string, {
        experienciaId: 'exp-1',
        eventoId: null,
        clienteEmail: 'cliente@example.com',
        clienteTelefono: null,
        comprobanteArchivo: null,
        kushkiTicketNumber: null,
        asistenciaRegistrada: null,
        motivoCancelacion: null,
        porcentajeReembolso: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        version: 0,
        ...fila,
      });
    },
    _filas: filas,
  };
}

function crearKushkiFalso(refundResult: Partial<KushkiChargeResult> = { approved: true }) {
  return { refund: vi.fn(async () => ({ approved: true, ...refundResult })) };
}

const POLITICA_POR_DEFECTO: PoliticaCancelacionCms = {
  reembolsoCompletoHoras: 72,
  reembolsoParcialHoras: 24,
  reembolsoParcialPorcentaje: 50,
  verificacionSlaHorasHabiles: 24,
};

function crearStrapiFalso(politica: PoliticaCancelacionCms | null = POLITICA_POR_DEFECTO) {
  return { getPoliticaCancelacion: vi.fn(async () => politica) };
}

function horasDesdeAhora(horas: number): Date {
  return new Date(Date.now() + horas * 60 * 60 * 1000);
}

describe('CancelacionService', () => {
  let prisma: ReturnType<typeof crearPrismaFalso>;
  let kushki: ReturnType<typeof crearKushkiFalso>;
  let strapi: ReturnType<typeof crearStrapiFalso>;
  let service: CancelacionService;

  function construir(politica: PoliticaCancelacionCms | null = POLITICA_POR_DEFECTO) {
    prisma = crearPrismaFalso();
    kushki = crearKushkiFalso();
    strapi = crearStrapiFalso(politica);
    const reservasService = new ReservasService(
      prisma as any,
      strapi as any,
      { enviarConfirmacion: vi.fn(), notificarRechazo: vi.fn(), notificarGestorNuevoComprobante: vi.fn() } as any,
    );
    service = new CancelacionService(reservasService, strapi as any, kushki as any);
  }

  beforeEach(() => construir());

  describe('verificación del correo (no es autenticación real, pero evita cancelar por id adivinado)', () => {
    it('rechaza si el correo no coincide con el de la reserva', async () => {
      prisma._sembrar({ id: 'r-email', estado: 'PENDIENTE_PAGO', fecha: horasDesdeAhora(1), montoCentavos: 1000 });
      await expect(service.cancelarPorCliente('r-email', 'otro@example.com')).rejects.toThrow(
        BadRequestException,
      );
      expect(prisma._filas.get('r-email').estado).toBe('PENDIENTE_PAGO');
    });

    it('el correo no distingue mayúsculas/minúsculas', async () => {
      prisma._sembrar({ id: 'r-email-2', estado: 'PENDIENTE_PAGO', fecha: horasDesdeAhora(1), montoCentavos: 1000 });
      const resultado = await service.cancelarPorCliente('r-email-2', 'CLIENTE@EXAMPLE.COM');
      expect(resultado.estado).toBe('CANCELADA_CLIENTE');
    });
  });

  describe('POL-004 — sin pago confirmado, cancela sin cargo', () => {
    it('PENDIENTE_PAGO -> CANCELADA_CLIENTE con 0% de reembolso', async () => {
      prisma._sembrar({ id: 'r1', estado: 'PENDIENTE_PAGO', fecha: horasDesdeAhora(1), montoCentavos: 1000 });
      const resultado = await service.cancelarPorCliente('r1', 'cliente@example.com');
      expect(resultado.estado).toBe('CANCELADA_CLIENTE');
      expect(resultado.porcentajeReembolso).toBe(0);
      expect(resultado.motivoCancelacion).toBe('CLIENTE_CANCELA');
    });

    it('PENDIENTE_VERIFICACION -> CANCELADA_CLIENTE con 0% de reembolso', async () => {
      prisma._sembrar({
        id: 'r2',
        estado: 'PENDIENTE_VERIFICACION',
        fecha: horasDesdeAhora(1),
        montoCentavos: 1000,
      });
      const resultado = await service.cancelarPorCliente('r2', 'cliente@example.com');
      expect(resultado.estado).toBe('CANCELADA_CLIENTE');
      expect(resultado.porcentajeReembolso).toBe(0);
    });
  });

  describe('POL-001..003 — CONFIRMADA, según antelación (política leída de Strapi)', () => {
    it('>=72h -> REEMBOLSO_PENDIENTE con 100%', async () => {
      prisma._sembrar({ id: 'r3', estado: 'CONFIRMADA', fecha: horasDesdeAhora(100), montoCentavos: 1000 });
      const resultado = await service.cancelarPorCliente('r3', 'cliente@example.com');
      expect(resultado.estado).toBe('REEMBOLSO_PENDIENTE');
      expect(resultado.porcentajeReembolso).toBe(100);
    });

    it('entre 24h y 72h -> REEMBOLSO_PENDIENTE con el % configurado (50%)', async () => {
      prisma._sembrar({ id: 'r4', estado: 'CONFIRMADA', fecha: horasDesdeAhora(30), montoCentavos: 1000 });
      const resultado = await service.cancelarPorCliente('r4', 'cliente@example.com');
      expect(resultado.estado).toBe('REEMBOLSO_PENDIENTE');
      expect(resultado.porcentajeReembolso).toBe(50);
    });

    it('<24h -> CANCELADA_CLIENTE con 0%', async () => {
      prisma._sembrar({ id: 'r5', estado: 'CONFIRMADA', fecha: horasDesdeAhora(5), montoCentavos: 1000 });
      const resultado = await service.cancelarPorCliente('r5', 'cliente@example.com');
      expect(resultado.estado).toBe('CANCELADA_CLIENTE');
      expect(resultado.porcentajeReembolso).toBe(0);
    });

    it('usa el umbral de Strapi, no un valor hardcodeado: 30h ya no alcanza con una política de 48h', async () => {
      construir({ ...POLITICA_POR_DEFECTO, reembolsoParcialHoras: 48 });
      prisma._sembrar({ id: 'r6', estado: 'CONFIRMADA', fecha: horasDesdeAhora(30), montoCentavos: 1000 });
      const resultado = await service.cancelarPorCliente('r6', 'cliente@example.com');
      expect(resultado.estado).toBe('CANCELADA_CLIENTE');
      expect(resultado.porcentajeReembolso).toBe(0);
    });

    it('si Strapi no responde, usa los valores por defecto documentados (72h/24h/50%) en vez de bloquear', async () => {
      construir(null);
      prisma._sembrar({ id: 'r7', estado: 'CONFIRMADA', fecha: horasDesdeAhora(30), montoCentavos: 1000 });
      const resultado = await service.cancelarPorCliente('r7', 'cliente@example.com');
      expect(resultado.estado).toBe('REEMBOLSO_PENDIENTE');
      expect(resultado.porcentajeReembolso).toBe(50);
    });
  });

  describe('POL-005 — Hacienda cancela', () => {
    it('CONFIRMADA -> REEMBOLSO_PENDIENTE con 100% y motivo HACIENDA_CANCELA', async () => {
      prisma._sembrar({ id: 'r8', estado: 'CONFIRMADA', fecha: horasDesdeAhora(5), montoCentavos: 1000 });
      const resultado = await service.cancelarPorHacienda('r8');
      expect(resultado.estado).toBe('REEMBOLSO_PENDIENTE');
      expect(resultado.porcentajeReembolso).toBe(100);
      expect(resultado.motivoCancelacion).toBe('HACIENDA_CANCELA');
    });
  });

  describe('POL-006/007 — ejecutar el reembolso', () => {
    it('Kushki, reembolso total (100%): llama a refund() sin monto parcial', async () => {
      prisma._sembrar({
        id: 'r9',
        estado: 'REEMBOLSO_PENDIENTE',
        fecha: horasDesdeAhora(100),
        montoCentavos: 1000,
        metodoPago: 'KUSHKI',
        kushkiTicketNumber: 'TCK-1',
        porcentajeReembolso: 100,
      });
      const resultado = await service.procesarReembolso('r9');
      expect(resultado.estado).toBe('REEMBOLSADA');
      expect(kushki.refund).toHaveBeenCalledWith('TCK-1', undefined);
    });

    it('Kushki, reembolso parcial (50%): llama a refund() con el monto parcial', async () => {
      prisma._sembrar({
        id: 'r10',
        estado: 'REEMBOLSO_PENDIENTE',
        fecha: horasDesdeAhora(30),
        montoCentavos: 1000,
        metodoPago: 'KUSHKI',
        kushkiTicketNumber: 'TCK-2',
        porcentajeReembolso: 50,
      });
      const resultado = await service.procesarReembolso('r10');
      expect(resultado.estado).toBe('REEMBOLSADA');
      expect(kushki.refund).toHaveBeenCalledWith('TCK-2', 500);
    });

    it('Transferencia: no llama a Kushki (reembolso manual)', async () => {
      prisma._sembrar({
        id: 'r11',
        estado: 'REEMBOLSO_PENDIENTE',
        fecha: horasDesdeAhora(100),
        montoCentavos: 1000,
        metodoPago: 'TRANSFERENCIA',
        porcentajeReembolso: 100,
      });
      const resultado = await service.procesarReembolso('r11');
      expect(resultado.estado).toBe('REEMBOLSADA');
      expect(kushki.refund).not.toHaveBeenCalled();
    });

    it('si Kushki rechaza el reembolso, no transiciona la reserva', async () => {
      kushki.refund.mockResolvedValueOnce({ approved: false, responseText: 'fuera de plazo' });
      prisma._sembrar({
        id: 'r12',
        estado: 'REEMBOLSO_PENDIENTE',
        fecha: horasDesdeAhora(100),
        montoCentavos: 1000,
        metodoPago: 'KUSHKI',
        kushkiTicketNumber: 'TCK-3',
        porcentajeReembolso: 100,
      });
      await expect(service.procesarReembolso('r12')).rejects.toThrow(BadRequestException);
      expect(prisma._filas.get('r12').estado).toBe('REEMBOLSO_PENDIENTE');
    });

    it('sin porcentajeReembolso calculado, rechaza con un mensaje claro', async () => {
      prisma._sembrar({
        id: 'r13',
        estado: 'REEMBOLSO_PENDIENTE',
        fecha: horasDesdeAhora(100),
        montoCentavos: 1000,
        metodoPago: 'KUSHKI',
      });
      await expect(service.procesarReembolso('r13')).rejects.toThrow(BadRequestException);
    });
  });
});
