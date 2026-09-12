import { registerAs } from '@nestjs/config';
export default registerAs('kushki', () => ({
    env: process.env.KUSHKI_ENV ?? 'uat',
    baseUrl: process.env.KUSHKI_ENV === 'production'
        ? 'https://api.kushkipagos.com'
        : 'https://api-uat.kushkipagos.com',
    publicMerchantId: process.env.KUSHKI_PUBLIC_MERCHANT_ID ?? '',
    privateMerchantId: process.env.KUSHKI_PRIVATE_MERCHANT_ID ?? '',
    webhookCallbackUrl: process.env.KUSHKI_WEBHOOK_CALLBACK_URL ?? '',
    webhookHeaderName: 'X-Hacienda-Webhook-Secret',
    webhookHeaderSecret: process.env.KUSHKI_WEBHOOK_HEADER_SECRET ?? '',
}));
//# sourceMappingURL=kushki.config.js.map