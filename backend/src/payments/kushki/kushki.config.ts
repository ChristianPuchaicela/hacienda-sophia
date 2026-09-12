// @spec-anchor: pagos/kushki
import { registerAs } from '@nestjs/config';

/**
 * Config de Kushki leída de variables de entorno. En desarrollo apunta al
 * ambiente UAT (sandbox) público de Kushki mientras el cliente no entrega
 * las credenciales reales de su comercio — ver nota de implementación en
 * specs/04-pagos-y-reservas/kushki.md.
 */
export default registerAs('kushki', () => ({
  env: process.env.KUSHKI_ENV ?? 'uat',
  baseUrl:
    process.env.KUSHKI_ENV === 'production'
      ? 'https://api.kushkipagos.com'
      : 'https://api-uat.kushkipagos.com',
  publicMerchantId: process.env.KUSHKI_PUBLIC_MERCHANT_ID ?? '',
  privateMerchantId: process.env.KUSHKI_PRIVATE_MERCHANT_ID ?? '',
  // URL pública de nuestro webhook, registrada en cada cargo (PAG-003).
  webhookCallbackUrl: process.env.KUSHKI_WEBHOOK_CALLBACK_URL ?? '',
  // Kushki no firma el webhook de transacción por HMAC: reenvía tal cual un
  // header custom que nosotros definimos al crear el cargo
  // (`webhooks[].headers`). Verificamos ese valor al recibir la notificación.
  webhookHeaderName: 'X-Hacienda-Webhook-Secret',
  webhookHeaderSecret: process.env.KUSHKI_WEBHOOK_HEADER_SECRET ?? '',
}));
