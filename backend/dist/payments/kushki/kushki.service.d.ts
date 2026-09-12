import type { ConfigType } from '@nestjs/config';
import kushkiConfig from './kushki.config.js';
import type { CreateChargeDto } from './dto/create-charge.dto.js';
export interface KushkiChargeResult {
    approved: boolean;
    ticketNumber?: string;
    responseCode?: string;
    responseText?: string;
}
export declare class KushkiService {
    private readonly config;
    private readonly logger;
    constructor(config: ConfigType<typeof kushkiConfig>);
    createCharge(dto: CreateChargeDto): Promise<KushkiChargeResult>;
    refund(ticketNumber: string, amountCentsParcial?: number): Promise<KushkiChargeResult>;
    verifyWebhookHeader(receivedSecret: string | undefined): boolean;
}
