// @spec-anchor: pagos/transferencia-bancaria
import { Test, TestingModule } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import transferenciaConfig from './transferencia.config.js';
import { TransferenciaService } from './transferencia.service.js';

const config = {
  titular: 'Hacienda Sophia S.A.',
  banco: 'Banco de Prueba',
  tipoCuenta: 'Corriente',
  numeroCuenta: '0000000000',
  cedulaRuc: '0000000000001',
  emailComprobante: 'reservas@haciendasophia.com',
};

async function buildService() {
  const module: TestingModule = await Test.createTestingModule({
    providers: [
      TransferenciaService,
      { provide: transferenciaConfig.KEY, useValue: config },
    ],
  }).compile();

  return module.get(TransferenciaService);
}

describe('TransferenciaService', () => {
  it('PAG-005: arma los datos bancarios con una referencia derivada del reservaId', async () => {
    const service = await buildService();
    const resultado = service.datosBancarios('reserva-abc123', 45.5);

    expect(resultado).toEqual({
      ...config,
      referencia: 'HS-RESERVA-ABC123',
      montoUsd: 45.5,
    });
  });

  it('PAG-005: la referencia es determinística — la misma reserva siempre da la misma referencia', async () => {
    const service = await buildService();
    const a = service.datosBancarios('reserva-xyz', 10);
    const b = service.datosBancarios('reserva-xyz', 10);
    expect(a.referencia).toBe(b.referencia);
  });

  it('PAG-006: acepta JPG, PNG y PDF hasta 5MB', async () => {
    const service = await buildService();
    const tamanoValido = 4 * 1024 * 1024;

    for (const mimetype of ['image/jpeg', 'image/png', 'application/pdf']) {
      expect(service.validarComprobante({ mimetype, size: tamanoValido })).toEqual({
        valido: true,
      });
    }
  });

  it('PAG-006: rechaza formatos no permitidos con un mensaje claro', async () => {
    const service = await buildService();
    const resultado = service.validarComprobante({
      mimetype: 'application/zip',
      size: 1024,
    });

    expect(resultado.valido).toBe(false);
    expect(resultado.error).toMatch(/Formato no permitido/);
  });

  it('PAG-006: rechaza archivos de más de 5MB con un mensaje claro', async () => {
    const service = await buildService();
    const resultado = service.validarComprobante({
      mimetype: 'image/png',
      size: 6 * 1024 * 1024,
    });

    expect(resultado.valido).toBe(false);
    expect(resultado.error).toMatch(/5 MB/);
  });

  it('PAG-006: acepta un archivo exactamente en el límite de 5MB', async () => {
    const service = await buildService();
    const resultado = service.validarComprobante({
      mimetype: 'image/png',
      size: 5 * 1024 * 1024,
    });

    expect(resultado.valido).toBe(true);
  });
});
