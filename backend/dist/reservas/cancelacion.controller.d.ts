import { CancelacionService } from './cancelacion.service.js';
export declare class CancelacionController {
    private readonly cancelacionService;
    constructor(cancelacionService: CancelacionService);
    cancelar(id: string, body: unknown): Promise<{
        estado: import("../generated/prisma/enums.js").ReservaEstado;
        id: string;
        clienteNombre: string;
        clienteEmail: string;
        fecha: Date;
        personas: number;
        montoCentavos: number;
        experienciaId: string | null;
        eventoId: string | null;
        clienteTelefono: string | null;
        metodoPago: import("../generated/prisma/enums.js").MetodoPago | null;
        comprobanteArchivo: string | null;
        kushkiTicketNumber: string | null;
        asistenciaRegistrada: boolean | null;
        motivoCancelacion: import("../generated/prisma/enums.js").MotivoCancelacion | null;
        porcentajeReembolso: number | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    procesarReembolso(id: string): Promise<{
        estado: import("../generated/prisma/enums.js").ReservaEstado;
        id: string;
        clienteNombre: string;
        clienteEmail: string;
        fecha: Date;
        personas: number;
        montoCentavos: number;
        experienciaId: string | null;
        eventoId: string | null;
        clienteTelefono: string | null;
        metodoPago: import("../generated/prisma/enums.js").MetodoPago | null;
        comprobanteArchivo: string | null;
        kushkiTicketNumber: string | null;
        asistenciaRegistrada: boolean | null;
        motivoCancelacion: import("../generated/prisma/enums.js").MotivoCancelacion | null;
        porcentajeReembolso: number | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
