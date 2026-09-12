import type { ConfigType } from '@nestjs/config';
import transferenciaConfig from './transferencia.config.js';
export interface DatosBancarios {
    titular: string;
    banco: string;
    tipoCuenta: string;
    numeroCuenta: string;
    cedulaRuc: string;
    emailComprobante: string;
    referencia: string;
    montoUsd: number;
}
export interface ValidacionComprobante {
    valido: boolean;
    error?: string;
}
export declare const TIPOS_PERMITIDOS: Set<string>;
export declare class TransferenciaService {
    private readonly config;
    constructor(config: ConfigType<typeof transferenciaConfig>);
    datosBancarios(reservaId: string, montoUsd: number): DatosBancarios;
    validarComprobante(archivo: {
        mimetype: string;
        size: number;
    }): ValidacionComprobante;
}
