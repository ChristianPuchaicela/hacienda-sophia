export interface CreateChargeDto {
    token: string;
    amountCents: number;
    reservaId: string;
}
export declare function isCreateChargeDto(body: unknown): body is CreateChargeDto;
