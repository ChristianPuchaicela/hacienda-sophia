import { StreamableFile } from '@nestjs/common';
import { ReservasService } from '../../reservas/reservas.service.js';
import { TransferenciaService } from './transferencia.service.js';
export declare class TransferenciaController {
    private readonly transferenciaService;
    private readonly reservasService;
    constructor(transferenciaService: TransferenciaService, reservasService: ReservasService);
    datosBancarios(reservaId: string, montoUsd: string): import("./transferencia.service.js").DatosBancarios;
    subirComprobante(reservaId: string | undefined, archivo?: Express.Multer.File): Promise<{
        recibido: boolean;
        archivo: string;
    }>;
    descargarComprobante(archivo: string): StreamableFile;
}
