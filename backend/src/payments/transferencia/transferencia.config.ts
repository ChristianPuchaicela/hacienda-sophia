// @spec-anchor: pagos/transferencia-bancaria
import { registerAs } from '@nestjs/config';

/**
 * Datos de la cuenta bancaria de Hacienda Sophia (PAG-005). El cliente
 * todavía no los ha entregado — mientras tanto se leen de variables de
 * entorno con placeholders explícitos (ver backend/.env.example) para que
 * sea imposible confundirlos con datos reales si algo se despliega antes
 * de tiempo. Cuando el cliente los entregue, el cambio es solo de
 * variables de entorno, sin tocar `transferencia.service.ts`.
 */
export default registerAs('transferencia', () => ({
  titular: process.env.TRANSFERENCIA_TITULAR ?? 'PENDIENTE — completar con datos reales',
  banco: process.env.TRANSFERENCIA_BANCO ?? 'PENDIENTE',
  tipoCuenta: process.env.TRANSFERENCIA_TIPO_CUENTA ?? 'PENDIENTE',
  numeroCuenta: process.env.TRANSFERENCIA_NUMERO_CUENTA ?? 'PENDIENTE',
  cedulaRuc: process.env.TRANSFERENCIA_CEDULA_RUC ?? 'PENDIENTE',
  emailComprobante: process.env.TRANSFERENCIA_EMAIL_COMPROBANTE ?? 'PENDIENTE',
}));
