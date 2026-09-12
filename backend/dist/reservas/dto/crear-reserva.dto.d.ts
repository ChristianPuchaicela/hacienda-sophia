export interface CrearReservaDto {
    experienciaId?: string;
    eventoId?: string;
    fecha: string;
    personas: number;
    clienteNombre: string;
    clienteEmail: string;
    clienteTelefono?: string;
    metodoPago: 'kushki' | 'transferencia';
}
export declare function validarCrearReservaDto(body: unknown): string | null;
