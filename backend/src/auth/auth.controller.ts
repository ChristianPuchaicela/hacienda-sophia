// @spec-anchor: arquitectura/autenticacion-backend
import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() body: unknown) {
    const { email, password } = (body as { email?: unknown; password?: unknown }) ?? {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      throw new BadRequestException('email y password son requeridos');
    }
    return this.authService.login(email, password);
  }
}
