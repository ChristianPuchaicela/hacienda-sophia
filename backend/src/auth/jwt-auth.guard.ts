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

/** Nombre de la cookie httpOnly que guarda el JWT de sesión de staff (ver
 * auth.controller.ts) — un solo lugar para no repetir el literal. */
export const COOKIE_NOMBRE_TOKEN = 'hs_staff_token';

/**
 * Exige una sesión de staff válida. No decide *qué* rol puede pasar —
 * eso es `RolesGuard`, que corre después y lee `request.usuario.rol` que
 * este guard deja puesto.
 *
 * auditoría 2026-09-14: el token vive en la cookie httpOnly
 * `hs_staff_token` (ver auth.controller.ts) — antes viajaba en
 * `localStorage` del Frontend, leíble por cualquier XSS del sitio. Se
 * mantiene `Authorization: Bearer <token>` como *fallback* (no como
 * primera opción) para clientes no-navegador (curl/Postman/un futuro
 * cliente móvil) que no manejan cookies.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestConUsuario>();
    const tokenDeCookie = (request.cookies as Record<string, string> | undefined)?.[COOKIE_NOMBRE_TOKEN];
    const authHeader = request.headers.authorization;
    const tokenDeHeader = authHeader?.startsWith('Bearer ') ? authHeader.slice('Bearer '.length) : undefined;
    const token = tokenDeCookie || tokenDeHeader;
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
