// @spec-anchor: arquitectura/operacion-produccion
import { ServiceUnavailableException } from '@nestjs/common';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HealthController } from './health.controller.js';

function crearPrismaFalso(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    $queryRaw: vi.fn(async () => [{ '?column?': 1 }]),
    ...overrides,
  };
}

describe('HealthController', () => {
  const fetchOriginal = global.fetch;

  afterEach(() => {
    global.fetch = fetchOriginal;
    delete process.env.STRAPI_URL;
  });

  it('status "ok" cuando Postgres y Strapi responden', async () => {
    const prisma = crearPrismaFalso();
    global.fetch = vi.fn(async () => new Response(null, { status: 200 })) as unknown as typeof fetch;
    const controller = new HealthController(prisma as any);

    const resultado = await controller.check();

    expect(resultado).toEqual({ status: 'ok', postgres: true, strapi: true });
  });

  it('status "degraded" (200, no 503) cuando Postgres está bien pero Strapi no responde', async () => {
    const prisma = crearPrismaFalso();
    global.fetch = vi.fn(async () => {
      throw new Error('ECONNREFUSED');
    }) as unknown as typeof fetch;
    const controller = new HealthController(prisma as any);

    const resultado = await controller.check();

    expect(resultado).toEqual({ status: 'degraded', postgres: true, strapi: false });
  });

  it('lanza 503 cuando Postgres no responde (Strapi ni se consulta)', async () => {
    const prisma = crearPrismaFalso({
      $queryRaw: vi.fn(async () => {
        throw new Error('connection refused');
      }),
    });
    const fetchEspiado = vi.fn();
    global.fetch = fetchEspiado as unknown as typeof fetch;
    const controller = new HealthController(prisma as any);

    await expect(controller.check()).rejects.toThrow(ServiceUnavailableException);
    expect(fetchEspiado).not.toHaveBeenCalled();
  });

  it('trata cualquier respuesta HTTP de Strapi (incluso 403/404) como "arriba"', async () => {
    const prisma = crearPrismaFalso();
    global.fetch = vi.fn(async () => new Response(null, { status: 403 })) as unknown as typeof fetch;
    const controller = new HealthController(prisma as any);

    const resultado = await controller.check();

    expect(resultado.strapi).toBe(true);
  });
});
