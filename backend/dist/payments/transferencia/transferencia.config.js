import { registerAs } from '@nestjs/config';
export default registerAs('transferencia', () => ({
    titular: process.env.TRANSFERENCIA_TITULAR ?? 'PENDIENTE — completar con datos reales',
    banco: process.env.TRANSFERENCIA_BANCO ?? 'PENDIENTE',
    tipoCuenta: process.env.TRANSFERENCIA_TIPO_CUENTA ?? 'PENDIENTE',
    numeroCuenta: process.env.TRANSFERENCIA_NUMERO_CUENTA ?? 'PENDIENTE',
    cedulaRuc: process.env.TRANSFERENCIA_CEDULA_RUC ?? 'PENDIENTE',
    emailComprobante: process.env.TRANSFERENCIA_EMAIL_COMPROBANTE ?? 'PENDIENTE',
}));
//# sourceMappingURL=transferencia.config.js.map