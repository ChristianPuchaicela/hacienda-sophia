// @spec-anchor: arquitectura/autenticacion-backend
import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { RolesGuard } from './roles.guard.js';

// Global (mismo patrón que PrismaModule): JwtAuthGuard/RolesGuard los usan
// controllers de varios módulos de negocio (reservas, cancelación) — sin
// esto, cada uno tendría que importar AuthModule por separado.
@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: () => {
        const secret = process.env.JWT_SECRET;
        if (!secret) {
          // Sin JWT_SECRET, cualquier valor "adivinable" firmaría tokens
          // válidos — mejor fallar fuerte al arrancar que emitir tokens
          // inseguros en silencio.
          throw new Error(
            'JWT_SECRET no configurado. Generar uno con: openssl rand -base64 32 (ver backend/.env.example).',
          );
        }
        return { secret, signOptions: { algorithm: 'HS256' } };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthGuard, RolesGuard],
  exports: [JwtModule, AuthService, JwtAuthGuard, RolesGuard],
})
export class AuthModule {}
