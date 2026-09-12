declare const _default: (() => {
    env: string;
    baseUrl: string;
    publicMerchantId: string;
    privateMerchantId: string;
    webhookCallbackUrl: string;
    webhookHeaderName: string;
    webhookHeaderSecret: string;
}) & import("@nestjs/config").ConfigFactoryKeyHost<{
    env: string;
    baseUrl: string;
    publicMerchantId: string;
    privateMerchantId: string;
    webhookCallbackUrl: string;
    webhookHeaderName: string;
    webhookHeaderSecret: string;
}>;
export default _default;
