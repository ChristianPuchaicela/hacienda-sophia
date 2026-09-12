export function isCreateChargeDto(body) {
    if (typeof body !== 'object' || body === null)
        return false;
    const b = body;
    return (typeof b.token === 'string' &&
        b.token.length > 0 &&
        typeof b.amountCents === 'number' &&
        Number.isInteger(b.amountCents) &&
        b.amountCents > 0 &&
        typeof b.reservaId === 'string' &&
        b.reservaId.length > 0);
}
//# sourceMappingURL=create-charge.dto.js.map