import { ReservasService } from '../../reservas/reservas.service.js';
import { KushkiService } from './kushki.service.js';
export declare class KushkiController {
    private readonly kushkiService;
    private readonly reservasService;
    private readonly logger;
    constructor(kushkiService: KushkiService, reservasService: ReservasService);
    createCharge(body: unknown): Promise<import("./kushki.service.js").KushkiChargeResult>;
    handleWebhook(body: unknown, webhookSecret: string | undefined): Promise<{
        received: boolean;
    }>;
}
