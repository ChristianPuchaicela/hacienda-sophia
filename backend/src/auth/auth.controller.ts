// @spec-anchor: arquitectura/autenticacion-backend
// @spec-anchor: arquitectura/rate-limiting
import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** arquitectura/rate-limiting — más estricto que el límite global: frena
   * fuerza bruta de contraseña (no hay bloqueo de cuenta ni captcha). */
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('login')
  async login(@Body() body: unknown) {
    const { email, password } = (body as { email?: unknown; password?: unknown }) ?? {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      throw new BadRequestException('email y password son requeridos');
    }
    return this.authService.login(email, password);
  }
}
