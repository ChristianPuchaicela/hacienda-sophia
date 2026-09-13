// @spec-anchor: funcionales/motor-reservas
// @spec-anchor: pagos/fsm-reserva
import { ConflictException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CapacidadCms } from '../cms/strapi.service.js';
import { validarCrearReservaDto, type CrearReservaDto } from './dto/crear-reserva.dto.js';
import { ReservasService } from './reservas.service.js';

/** Fake mínimo de PrismaService (solo `reserva.*`) — se comporta como un
 * almacén en memoria en vez de mockear cada combinación de argumentos por
 * separado, para que las pruebas se parezcan a cómo se usa Prisma de verdad. */
function crearPrismaFalso() {
  const filas = new Map<string, any>();
  let contador = 0;

  return {
    reserva: {
      create: vi.fn(async ({ data }: any) => {
        const id = `reserva-${++contador}`;
        const fila = {
          id,
          experienciaId: null,
          eventoId: null,
          clienteTelefono: null,
          metodoPago: null,
          comprobanteArchivo: null,
          kushkiTicketNumber: null,
          asistenciaRegistrada: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          estado: 'INICIADA',
          version: 0,
          ...data,
        };
        filas.set(id, fila);
        return fila;
      }),
      findUnique: vi.fn(async ({ where: { id } }: any) => filas.get(id) ?? null),
      update: vi.fn(async ({ where: { id }, data }: any) => {
        const fila = { ...filas.get(id), ...data, updatedAt: new Date() };
        filas.set(id, fila);
        return fila;
      }),
      /** pagos/fsm-reserva / pagos/kushki — optimistic locking: solo
       * actualiza si TODOS los campos de `where` (version, estado, etc.)
       * todavía coinciden con la fila en memoria, igual que la
       * restricción real de Postgres vía Prisma. */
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
      aggregate: vi.fn(async ({ where }: any) => {
        let suma = 0;
        for (const fila of filas.values()) {
          if (where.experienciaId !== undefined && fila.experienciaId !== where.experienciaId) continue;
          if (where.eventoId !== undefined && fila.eventoId !== where.eventoId) continue;
          if (fila.fecha.getTime() !== where.fecha.getTime()) continue;
          if (!where.estado.in.includes(fila.estado)) continue;
          suma += fila.personas;
        }
        return { _sum: { personas: suma || null } };
      }),
      findMany: vi.fn(async ({ where }: any) => {
        return [...filas.values()].filter((fila) =>
          where.OR.some((cond: any) => fila.estado === cond.estado && fila.createdAt < cond.createdAt.lt),
        );
      }),
    },
    _filas: filas,
  };
}

function crearStrapiFalso(capacidad: Partial<CapacidadCms> = {}) {
  const cms: CapacidadCms = { capacidad: 10, disponible: true, precioUsd: 25, ...capacidad };
  return {
    getCapacidadExperiencia: vi.fn(async () => cms),
    getCapacidadEvento: vi.fn(async () => cms),
    getPoliticaCancelacion: vi.fn(async () => null),
  };
}

function crearEmailFalso() {
  return {
    enviarConfirmacion: vi.fn(),
    notificarRechazo: vi.fn(),
    notificarGestorNuevoComprobante: vi.fn(),
  };
}

const dtoBase: CrearReservaDto = {
  experienciaId: 'exp-1',
  fecha: new Date(Date.now() + 100 * 60 * 60 * 1000).toISOString(), // +100h
  personas: 3,
  clienteNombre: 'Jose Perez',
  clienteEmail: 'jose@example.com',
  metodoPago: 'kushki',
};

describe('ReservasService', () => {
  let prisma: ReturnType<typeof crearPrismaFalso>;
  let strapi: ReturnType<typeof crearStrapiFalso>;
  let email: ReturnType<typeof crearEmailFalso>;
  let service: ReservasService;

  beforeEach(() => {
    prisma = crearPrismaFalso();
    strapi = crearStrapiFalso();
    email = crearEmailFalso();
    service = new ReservasService(prisma as any, strapi as any, email as any);
  });

  describe('RF-007 — disponibilidad y creación', () => {
    it('crea la reserva con el monto calculado desde el precio de Strapi (no confía en el cliente)', async () => {
      const reserva = await service.crear(dtoBase);
      expect(reserva.montoCentavos).toBe(25 * 100 * 3);
      expect(reserva.estado).toBe('PENDIENTE_PAGO');
      expect(reserva.metodoPago).toBe('KUSHKI');
    });

    it('Gherkin: 10 cupos, 8 ya reservados, intento de 3 → rechaza y no crea la reserva', async () => {
      // Deja 8 cupos ocupados en la misma fecha.
      await service.crear({ ...dtoBase, personas: 8 });

      await expect(service.crear({ ...dtoBase, personas: 3 })).rejects.toThrow(
        /No hay cupo/,
      );
    });

    it('permite reservar si el cupo restante alcanza exacto', async () => {
      await service.crear({ ...dtoBase, personas: 8 });
      const reserva = await service.crear({ ...dtoBase, personas: 2 });
      expect(reserva.estado).toBe('PENDIENTE_PAGO');
    });

    it('rechaza si la Experiencia/Evento no existe en el CMS', async () => {
      strapi.getCapacidadExperiencia.mockResolvedValueOnce(null as any);
      await expect(service.crear(dtoBase)).rejects.toThrow(NotFoundException);
    });

    it('rechaza si el editor marcó la experiencia como no disponible', async () => {
      strapi.getCapacidadExperiencia.mockResolvedValueOnce({
        capacidad: 10,
        disponible: false,
        precioUsd: 25,
      });
      await expect(service.crear(dtoBase)).rejects.toThrow(/No hay cupo/);
    });

    it('verificarDisponibilidad no crea nada, solo informa', async () => {
      const resultado = await service.verificarDisponibilidad({
        experienciaId: 'exp-1',
        fecha: new Date(dtoBase.fecha),
        personas: 3,
      });
      expect(resultado).toEqual({ disponible: true, cuposRestantes: 10 });
      expect(prisma.reserva.create).not.toHaveBeenCalled();
    });
  });

  describe('validarCrearReservaDto — criterio "sin método de pago no se permite avanzar"', () => {
    it('rechaza sin metodoPago', () => {
      const { metodoPago: _omit, ...sinMetodo } = dtoBase;
      expect(validarCrearReservaDto(sinMetodo)).toMatch(/metodoPago/);
    });

    it('acepta un payload completo y válido', () => {
      expect(validarCrearReservaDto(dtoBase)).toBeNull();
    });

    it('rechaza si no viene ni experienciaId ni eventoId, o vienen los dos', () => {
      const { experienciaId: _omit, ...sinExperiencia } = dtoBase;
      expect(validarCrearReservaDto(sinExperiencia)).toMatch(/experienciaId o eventoId/);
      expect(validarCrearReservaDto({ ...dtoBase, eventoId: 'evt-2' })).toMatch(
        /experienciaId o eventoId/,
      );
    });
  });

  describe('PAG-002 — pago con Kushki', () => {
    it('PAGO_APROBADO confirma la reserva y envía el email de confirmación', async () => {
      const reserva = await service.crear(dtoBase);
      const confirmada = await service.marcarPagoAprobado(reserva.id, 'TCK-1');

      expect(confirmada.estado).toBe('CONFIRMADA');
      expect(confirmada.kushkiTicketNumber).toBe('TCK-1');
      expect(email.enviarConfirmacion).toHaveBeenCalledOnce();
    });

    it('PAGO_RECHAZADO rechaza la reserva', async () => {
      const reserva = await service.crear(dtoBase);
      const rechazada = await service.marcarPagoRechazado(reserva.id);
      expect(rechazada.estado).toBe('RECHAZADA');
    });

    it('lanza NotFoundException si la reserva no existe', async () => {
      await expect(service.marcarPagoAprobado('no-existe')).rejects.toThrow(NotFoundException);
    });
  });

  describe('PAG-006/007 — transferencia bancaria', () => {
    it('COMPROBANTE_SUBIDO pasa a PENDIENTE_VERIFICACION y notifica al gestor', async () => {
      const reserva = await service.crear({ ...dtoBase, metodoPago: 'transferencia' });
      const actualizada = await service.marcarComprobanteSubido(reserva.id, 'comprobante.jpg');

      expect(actualizada.estado).toBe('PENDIENTE_VERIFICACION');
      expect(actualizada.comprobanteArchivo).toBe('comprobante.jpg');
      expect(email.notificarGestorNuevoComprobante).toHaveBeenCalledWith(reserva.id);
    });

    it('verificarComprobante(true) confirma y envía confirmación', async () => {
      const reserva = await service.crear({ ...dtoBase, metodoPago: 'transferencia' });
      await service.marcarComprobanteSubido(reserva.id, 'comprobante.jpg');
      const confirmada = await service.verificarComprobante(reserva.id, true);

      expect(confirmada.estado).toBe('CONFIRMADA');
      expect(email.enviarConfirmacion).toHaveBeenCalledOnce();
    });

    it('verificarComprobante(false) rechaza y notifica al cliente', async () => {
      const reserva = await service.crear({ ...dtoBase, metodoPago: 'transferencia' });
      await service.marcarComprobanteSubido(reserva.id, 'comprobante.jpg');
      const rechazada = await service.verificarComprobante(reserva.id, false);

      expect(rechazada.estado).toBe('RECHAZADA');
      expect(email.notificarRechazo).toHaveBeenCalledOnce();
    });

    it('no se puede subir comprobante sobre una reserva que eligió Kushki (guardia de la FSM)', async () => {
      const reserva = await service.crear({ ...dtoBase, metodoPago: 'kushki' });
      await expect(
        service.marcarComprobanteSubido(reserva.id, 'comprobante.jpg'),
      ).rejects.toThrow(/Guardia no satisfecha/);
    });
  });

  describe('PAG-008 / fsm-reserva — expiración por tiempo', () => {
    it('expira una reserva PENDIENTE_PAGO con más de 48h sin acción', async () => {
      const reserva = await service.crear(dtoBase);
      prisma._filas.get(reserva.id).createdAt = new Date(Date.now() - 49 * 60 * 60 * 1000);

      await service.expirarReservasVencidas();

      expect(prisma._filas.get(reserva.id).estado).toBe('EXPIRADA');
    });

    it('no toca una reserva PENDIENTE_PAGO reciente', async () => {
      const reserva = await service.crear(dtoBase);
      await service.expirarReservasVencidas();
      expect(prisma._filas.get(reserva.id).estado).toBe('PENDIENTE_PAGO');
    });

    it('expira una reserva PENDIENTE_VERIFICACION con más de 24h sin revisión', async () => {
      const reserva = await service.crear({ ...dtoBase, metodoPago: 'transferencia' });
      await service.marcarComprobanteSubido(reserva.id, 'comprobante.jpg');
      prisma._filas.get(reserva.id).createdAt = new Date(Date.now() - 25 * 60 * 60 * 1000);

      await service.expirarReservasVencidas();

      expect(prisma._filas.get(reserva.id).estado).toBe('EXPIRADA');
    });
  });

  describe('pagos/fsm-reserva — optimistic locking en aplicarTransicion', () => {
    it('reintento benigno: dos llamadas concurrentes con la misma foto de la reserva y el mismo destino no lanzan la segunda vez', async () => {
      const reserva = await service.crear(dtoBase); // PENDIENTE_PAGO, version 1
      // Dos "lecturas" idénticas, como si dos entregas del mismo webhook de
      // Kushki hubieran leído la fila antes de que cualquiera escribiera.
      const lectura1 = { ...reserva };
      const lectura2 = { ...reserva };

      const primera = await service.aplicarTransicion(lectura1, 'PAGO_APROBADO', {
        kushkiTicketNumber: 'TCK-1',
      });
      expect(primera.estado).toBe('CONFIRMADA');

      // La segunda todavía "cree" que la reserva sigue en version 1 — el
      // mismo evento, mismo destino calculado → no debe lanzar, debe
      // devolver la fila ya actualizada tal cual.
      const segunda = await service.aplicarTransicion(lectura2, 'PAGO_APROBADO', {
        kushkiTicketNumber: 'TCK-1',
      });
      expect(segunda.estado).toBe('CONFIRMADA');
      expect(segunda.id).toBe(reserva.id);
    });

    it('carrera real: si otra transición ya movió la reserva a un estado distinto, lanza ConflictException sin pisarlo', async () => {
      const reserva = await service.crear(dtoBase); // PENDIENTE_PAGO, version 1
      const lecturaVieja = { ...reserva };

      // Alguien más cancela la reserva primero (avanza la version real).
      await service.aplicarTransicion({ ...reserva }, 'CLIENTE_CANCELA', {});

      // La transición que "veníamos calculando" con la foto vieja intenta
      // aprobar un pago sobre una reserva que ya no está PENDIENTE_PAGO en
      // la base — no puede pisar la cancelación en silencio.
      await expect(
        service.aplicarTransicion(lecturaVieja, 'PAGO_APROBADO', { kushkiTicketNumber: 'TCK-1' }),
      ).rejects.toThrow(ConflictException);

      expect(prisma._filas.get(reserva.id).estado).toBe('CANCELADA_CLIENTE');
    });
  });

  describe('pagos/kushki — reservarIntentoDeCobro (idempotencia del cobro)', () => {
    it('reserva el mutex: incrementa version y deja estado/otros campos intactos', async () => {
      const reserva = await service.crear(dtoBase); // PENDIENTE_PAGO, version 1

      await service.reservarIntentoDeCobro(reserva.id);

      const fila = prisma._filas.get(reserva.id);
      expect(fila.version).toBe(2);
      expect(fila.estado).toBe('PENDIENTE_PAGO');
    });

    it('rechaza si la reserva ya no está PENDIENTE_PAGO (ej. ya se confirmó o se canceló)', async () => {
      const reserva = await service.crear(dtoBase);
      await service.marcarPagoAprobado(reserva.id, 'TCK-1'); // → CONFIRMADA

      await expect(service.reservarIntentoDeCobro(reserva.id)).rejects.toThrow(ConflictException);
    });

    it('carrera real: dos intentos de cobro simultáneos para la misma reserva — solo uno reserva el mutex, el otro nunca llegaría a golpear Kushki', async () => {
      const reserva = await service.crear(dtoBase); // PENDIENTE_PAGO, version 1
      // Congela la misma foto (version 1) para las dos lecturas internas
      // de `reservarIntentoDeCobro`, como si dos requests concurrentes
      // (doble submit/retry de red) hubieran leído la fila antes de que
      // cualquiera de los dos escribiera — es la carrera real que este
      // método existe para cerrar, no un artefacto de timing de test.
      const fotoConcurrente = { ...prisma._filas.get(reserva.id) };
      prisma.reserva.findUnique
        .mockResolvedValueOnce(fotoConcurrente)
        .mockResolvedValueOnce(fotoConcurrente);

      const resultados = await Promise.allSettled([
        service.reservarIntentoDeCobro(reserva.id),
        service.reservarIntentoDeCobro(reserva.id),
      ]);

      const exitosos = resultados.filter((r) => r.status === 'fulfilled');
      const fallidos = resultados.filter((r) => r.status === 'rejected');
      expect(exitosos).toHaveLength(1);
      expect(fallidos).toHaveLength(1);
      expect((fallidos[0] as PromiseRejectedResult).reason).toBeInstanceOf(ConflictException);
      // Solo un incremento real llegó a la fila — el mutex nunca deja
      // pasar a los dos.
      expect(prisma._filas.get(reserva.id).version).toBe(2);
    });
  });
});
