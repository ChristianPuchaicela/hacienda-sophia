// @spec-anchor: pagos/transferencia-bancaria
import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { closeSync, openSync, readSync } from 'node:fs';
import transferenciaConfig from './transferencia.config.js';

export interface DatosBancarios {
  titular: string;
  banco: string;
  tipoCuenta: string;
  numeroCuenta: string;
  cedulaRuc: string;
  emailComprobante: string;
  /** Referencia única de la reserva — el cliente debe incluirla en la transferencia. */
  referencia: string;
  montoUsd: number;
}

export interface ValidacionComprobante {
  valido: boolean;
  error?: string;
}

// Exportado porque el controller también lo necesita (rechaza el tipo
// inválido en el `fileFilter` de multer, antes de escribir a disco).
export const TIPOS_PERMITIDOS = new Set(['image/jpeg', 'image/png', 'application/pdf']);
const TAMANO_MAXIMO_BYTES = 5 * 1024 * 1024; // 5 MB (PAG-006)

/**
 * auditoría 2026-09-14 — firmas ("magic bytes") de los 3 tipos permitidos,
 * para verificar el contenido REAL del archivo contra lo que declara
 * `mimetype`. Antes de esto, `fileFilter`/`validarComprobante` confiaban
 * en el `Content-Type` que manda el propio cliente en el multipart —
 * trivial de falsificar (un archivo renombrado pasa el filtro igual).
 */
const FIRMAS_POR_TIPO: Record<string, (bytes: Buffer) => boolean> = {
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  'image/png': (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  'application/pdf': (b) => b.toString('ascii', 0, 4) === '%PDF',
};

@Injectable()
export class TransferenciaService {
  constructor(
    @Inject(transferenciaConfig.KEY)
    private readonly config: ConfigType<typeof transferenciaConfig>,
  ) {}

  /**
   * PAG-005 — Datos bancarios + referencia única para que el cliente
   * transfiera. La referencia se deriva del propio `reservaId` (ya único
   * por venir de la Reserva) — no necesita generador de secuencia propio.
   */
  datosBancarios(reservaId: string, montoUsd: number): DatosBancarios {
    return {
      titular: this.config.titular,
      banco: this.config.banco,
      tipoCuenta: this.config.tipoCuenta,
      numeroCuenta: this.config.numeroCuenta,
      cedulaRuc: this.config.cedulaRuc,
      emailComprobante: this.config.emailComprobante,
      referencia: `HS-${reservaId.toUpperCase()}`,
      montoUsd,
    };
  }

  /**
   * PAG-006 — Valida el comprobante subido (tipo, tamaño y, si se conoce
   * su ubicación en disco, contenido real) antes de aceptarlo. El
   * criterio de aceptación pide validar también en el cliente (respuesta
   * rápida sin esperar el POST) — este método es la validación de
   * servidor, que nunca debe faltar aunque el cliente ya haya validado
   * (el cliente no es confiable).
   *
   * `path` es opcional (auditoría 2026-09-14): el controller siempre lo
   * manda (multer con `diskStorage` ya escribió el archivo antes de
   * llamar acá), pero mantenerlo opcional evita romper un caller que solo
   * tenga `mimetype`/`size` disponibles (ej. una validación temprana
   * antes de que el archivo exista en disco).
   */
  validarComprobante(archivo: {
    mimetype: string;
    size: number;
    path?: string;
  }): ValidacionComprobante {
    if (!TIPOS_PERMITIDOS.has(archivo.mimetype)) {
      return { valido: false, error: 'Formato no permitido. Usa JPG, PNG o PDF.' };
    }
    if (archivo.size > TAMANO_MAXIMO_BYTES) {
      return { valido: false, error: 'El archivo supera el máximo de 5 MB.' };
    }
    if (archivo.path && !this.contenidoCoincideConTipoDeclarado(archivo.path, archivo.mimetype)) {
      return {
        valido: false,
        error: 'El contenido del archivo no coincide con el formato declarado.',
      };
    }
    return { valido: true };
  }

  /**
   * auditoría 2026-09-14 — compara los primeros bytes del archivo ya
   * escrito a disco contra la firma esperada para `mimetype` (ver
   * `FIRMAS_POR_TIPO`). Cualquier error de lectura se trata como "no
   * coincide" — nunca aceptar a ciegas un archivo que no se pudo
   * verificar.
   */
  private contenidoCoincideConTipoDeclarado(path: string, mimetype: string): boolean {
    const firma = FIRMAS_POR_TIPO[mimetype];
    if (!firma) return true; // mimetype ya filtrado arriba por TIPOS_PERMITIDOS — no debería pasar.
    try {
      const fd = openSync(path, 'r');
      const buffer = Buffer.alloc(8);
      readSync(fd, buffer, 0, 8, 0);
      closeSync(fd);
      return firma(buffer);
    } catch {
      return false;
    }
  }
}
