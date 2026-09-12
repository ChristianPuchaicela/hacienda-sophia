// @spec-anchor: arquitectura/backend-api-eleccion
// @spec-anchor: pagos/kushki
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // pagos/kushki (PAG-001/PAG-002): el frontend (otro origen/puerto) llama
  // directamente a /payments/kushki/charge desde el navegador con fetch().
  // FRONTEND_URL por defecto apunta al Next dev server local.
  app.enableCors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:3000' });
  await app.listen(process.env.PORT ?? 4000);
}
await bootstrap();
