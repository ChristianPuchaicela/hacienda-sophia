export function validarCrearReservaDto(body) {
    if (typeof body !== 'object' || body === null)
        return 'Payload inválido';
    const b = body;
    const tieneExperiencia = typeof b.experienciaId === 'string' && b.experienciaId.length > 0;
    const tieneEvento = typeof b.eventoId === 'string' && b.eventoId.length > 0;
    if (tieneExperiencia === tieneEvento) {
        return 'Debes indicar exactamente uno: experienciaId o eventoId';
    }
    if (typeof b.fecha !== 'string' || Number.isNaN(Date.parse(b.fecha))) {
        return 'fecha inválida';
    }
    if (typeof b.personas !== 'number' || !Number.isInteger(b.personas) || b.personas <= 0) {
        return 'personas debe ser un entero positivo';
    }
    if (typeof b.clienteNombre !== 'string' || b.clienteNombre.trim().length === 0) {
        return 'clienteNombre es requerido';
    }
    if (typeof b.clienteEmail !== 'string' || !b.clienteEmail.includes('@')) {
        return 'clienteEmail inválido';
    }
    if (b.clienteTelefono !== undefined && typeof b.clienteTelefono !== 'string') {
        return 'clienteTelefono inválido';
    }
    if (b.metodoPago !== 'kushki' && b.metodoPago !== 'transferencia') {
        return 'metodoPago es requerido (kushki o transferencia)';
    }
    return null;
}
//# sourceMappingURL=crear-reserva.dto.js.map