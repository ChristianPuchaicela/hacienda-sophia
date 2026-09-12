// @spec-anchor: pagos/transferencia-bancaria
import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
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
   * PAG-006 — Valida el comprobante subido (tipo y tamaño) antes de
   * aceptarlo. El criterio de aceptación pide validar también en el
   * cliente (respuesta rápida sin esperar el POST) — este método es la
   * validación de servidor, que nunca debe faltar aunque el cliente ya
   * haya validado (el cliente no es confiable).
   */
  validarComprobante(archivo: {
    mimetype: string;
    size: number;
  }): ValidacionComprobante {
    if (!TIPOS_PERMITIDOS.has(archivo.mimetype)) {
      return { valido: false, error: 'Formato no permitido. Usa JPG, PNG o PDF.' };
    }
    if (archivo.size > TAMANO_MAXIMO_BYTES) {
      return { valido: false, error: 'El archivo supera el máximo de 5 MB.' };
    }
    return { valido: true };
  }
}
