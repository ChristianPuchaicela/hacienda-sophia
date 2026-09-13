// @spec-anchor: arquitectura/autenticacion-backend
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { TokenPayload } from './auth.service.js';

/** Extiende Request para que `request.usuario` (poblado por este guard)
 * tenga tipo en vez de `any` en los controllers que lo leen. */
export interface RequestConUsuario extends Request {
  usuario?: TokenPayload;
}

/**
 * Exige `Authorization: Bearer <token>` válido. No decide *qué* rol
 * puede pasar — eso es `RolesGuard`, que corre después y lee
 * `request.usuario.rol` que este guard deja puesto.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestConUsuario>();
    const authHeader = request.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice('Bearer '.length) : undefined;
    if (!token) {
      throw new UnauthorizedException('Falta el token de autenticación');
    }

    try {
      request.usuario = await this.jwt.verifyAsync<TokenPayload>(token);
      return true;
    } catch {
      throw new UnauthorizedException('Token inválido o expirado');
    }
  }
}
