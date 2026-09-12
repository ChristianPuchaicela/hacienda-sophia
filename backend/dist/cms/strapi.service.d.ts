export declare class StrapiService {
    private readonly logger;
    private readonly baseUrl;
    getCapacidadExperiencia(id: string): Promise<CapacidadCms | null>;
    getCapacidadEvento(id: string): Promise<CapacidadCms | null>;
    getPoliticaCancelacion(): Promise<PoliticaCancelacionCms | null>;
    private fetchOne;
}
export interface CapacidadCms {
    capacidad: number;
    disponible: boolean;
    precioUsd: number;
}
export interface PoliticaCancelacionCms {
    reembolsoCompletoHoras: number;
    reembolsoParcialHoras: number;
    reembolsoParcialPorcentaje: number;
    verificacionSlaHorasHabiles: number;
}
