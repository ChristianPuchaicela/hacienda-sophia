// @spec-anchor: pagos/kushki
import { Test, TestingModule } from '@nestjs/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import kushkiConfig from './kushki.config.js';
import { KushkiService } from './kushki.service.js';

const baseConfig = {
  env: 'uat',
  baseUrl: 'https://api-uat.kushkipagos.com',
  publicMerchantId: 'test-public',
  privateMerchantId: 'test-private',
  webhookCallbackUrl: 'https://example.ngrok.app/payments/kushki/webhook',
  webhookHeaderName: 'X-Hacienda-Webhook-Secret',
  webhookHeaderSecret: 'test-secret',
};

async function buildService(configOverrides: Partial<typeof baseConfig> = {}) {
  const module: TestingModule = await Test.createTestingModule({
    providers: [
      KushkiService,
      { provide: kushkiConfig.KEY, useValue: { ...baseConfig, ...configOverrides } },
    ],
  }).compile();

  return module.get(KushkiService);
}

describe('KushkiService', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('PAG-002: crea el cargo cuando Kushki responde OK (tarjeta de prueba aprobada)', async () => {
    const service = await buildService();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ticketNumber: 'TCK-123' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await service.createCharge({
      token: 'tok_test_approved',
      amountCents: 10000,
      reservaId: 'reserva-1',
    });

    expect(result).toEqual({ approved: true, ticketNumber: 'TCK-123' });
    // Registra nuestro webhook en la propia petición de cargo (PAG-003).
    const [, requestInit] = fetchMock.mock.calls[0];
    const sentBody = JSON.parse(requestInit.body as string);
    expect(sentBody.webhooks[0].urls).toEqual([baseConfig.webhookCallbackUrl]);
    expect(sentBody.webhooks[0].headers[0]).toEqual({
      label: baseConfig.webhookHeaderName,
      value: baseConfig.webhookHeaderSecret,
    });
  });

  it('PAG-002: reporta rechazo cuando Kushki responde error (tarjeta de prueba rechazada)', async () => {
    const service = await buildService();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ code: '017', message: 'Fondos insuficientes' }),
      }),
    );

    const result = await service.createCharge({
      token: 'tok_test_declined',
      amountCents: 10000,
      reservaId: 'reserva-2',
    });

    expect(result.approved).toBe(false);
    expect(result.responseCode).toBe('017');
  });

  it('PAG-002: lanza error claro si falta el merchant id privado (credenciales aún no configuradas)', async () => {
    const service = await buildService({ privateMerchantId: '' });

    await expect(
      service.createCharge({ token: 't', amountCents: 100, reservaId: 'r' }),
    ).rejects.toThrow(/KUSHKI_PRIVATE_MERCHANT_ID/);
  });

  it('PAG-003: rechaza el webhook si no hay secreto configurado', async () => {
    const service = await buildService({ webhookHeaderSecret: '' });
    expect(service.verifyWebhookHeader('cualquier-valor')).toBe(false);
  });

  it('PAG-003: rechaza el webhook si el header no coincide con el secreto esperado', async () => {
    const service = await buildService();
    expect(service.verifyWebhookHeader('valor-incorrecto')).toBe(false);
  });

  it('PAG-003: acepta el webhook si el header trae el secreto esperado', async () => {
    const service = await buildService();
    expect(service.verifyWebhookHeader(baseConfig.webhookHeaderSecret)).toBe(true);
  });
});
