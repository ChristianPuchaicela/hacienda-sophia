// @spec-anchor: pagos/transferencia-bancaria
import { Test, TestingModule } from '@nestjs/testing';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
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

  describe('PAG-006 / auditoría 2026-09-14 — el contenido real debe coincidir con el mimetype declarado', () => {
    let dir: string;

    beforeEach(() => {
      dir = mkdtempSync(join(tmpdir(), 'hs-comprobante-'));
    });

    afterEach(() => {
      rmSync(dir, { recursive: true, force: true });
    });

    function archivoConBytes(nombre: string, bytes: Buffer): string {
      const ruta = join(dir, nombre);
      writeFileSync(ruta, bytes);
      return ruta;
    }

    it('acepta un PNG real (firma 89 50 4E 47) declarado como image/png', async () => {
      const service = await buildService();
      const ruta = archivoConBytes('foto.png', Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0]));

      const resultado = service.validarComprobante({ mimetype: 'image/png', size: 8, path: ruta });

      expect(resultado.valido).toBe(true);
    });

    it('acepta un PDF real (firma %PDF) declarado como application/pdf', async () => {
      const service = await buildService();
      const ruta = archivoConBytes('doc.pdf', Buffer.from('%PDF-1.4 resto del archivo'));

      const resultado = service.validarComprobante({ mimetype: 'application/pdf', size: 20, path: ruta });

      expect(resultado.valido).toBe(true);
    });

    it('rechaza un archivo de texto plano renombrado/relabeled como image/png', async () => {
      const service = await buildService();
      const ruta = archivoConBytes('malicioso.png', Buffer.from('esto no es una imagen'));

      const resultado = service.validarComprobante({ mimetype: 'image/png', size: 22, path: ruta });

      expect(resultado.valido).toBe(false);
      expect(resultado.error).toMatch(/no coincide/);
    });

    it('rechaza un ejecutable/script renombrado como application/pdf', async () => {
      const service = await buildService();
      // Firma de un script shell (#!/bin/sh), nada parecido a %PDF.
      const ruta = archivoConBytes('malicioso.pdf', Buffer.from('#!/bin/sh\nrm -rf /'));

      const resultado = service.validarComprobante({ mimetype: 'application/pdf', size: 19, path: ruta });

      expect(resultado.valido).toBe(false);
    });

    it('sin `path` (compatibilidad hacia atrás), no intenta verificar el contenido', async () => {
      const service = await buildService();

      const resultado = service.validarComprobante({ mimetype: 'image/png', size: 1024 });

      expect(resultado.valido).toBe(true);
    });
  });
});
