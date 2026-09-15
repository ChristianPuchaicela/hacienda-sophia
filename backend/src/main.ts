// @spec-anchor: arquitectura/backend-api-eleccion
// @spec-anchor: pagos/kushki
// @spec-anchor: arquitectura/autenticacion-backend
// @spec-anchor: no-funcionales/rendimiento-seo-seguridad
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // no-funcionales/rendimiento-seo-seguridad (auditoría 2026-09-14): el
  // Frontend ya tenía su propio set de cabeceras de seguridad
  // (next.config.ts) — el Backend no tenía ningún equivalente. `helmet()`
  // usa sus defaults (nosniff, sin X-Powered-By, etc.); sin CSP propia acá
  // tampoco (misma razón que en el Frontend: requiere su propia pasada).
  app.use(helmet());
  // arquitectura/autenticacion-backend: JwtAuthGuard lee el JWT de la
  // cookie httpOnly `hs_staff_token` — sin este middleware, `request.cookies`
  // no existe y el guard solo vería el fallback de `Authorization`.
  app.use(cookieParser());
  // pagos/kushki (PAG-001/PAG-002): el frontend (otro origen/puerto) llama
  // directamente a /payments/kushki/charge desde el navegador con fetch().
  // FRONTEND_URL por defecto apunta al Next dev server local.
  // `credentials: true` (auditoría 2026-09-14): necesario para que el
  // navegador mande/reciba la cookie de sesión de staff en requests
  // cross-origin (frontend:3000 ↔ backend:4000 en dev, distintos
  // subdominios en producción) — requiere un `origin` explícito, nunca
  // `*`, que ya era el caso acá.
  app.enableCors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:3000',
    credentials: true,
  });
  await app.listen(process.env.PORT ?? 4000);
}
await bootstrap();
