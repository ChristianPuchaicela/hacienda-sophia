// @spec-anchor: arquitectura/autenticacion-backend
import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { RolUsuario } from './auth.service.js';
import { ROLES_KEY } from './roles.decorator.js';
import type { RequestConUsuario } from './jwt-auth.guard.js';

/** Corre después de `JwtAuthGuard` (lee `request.usuario.rol`, que ese
 * guard deja puesto). Si el endpoint no tiene `@Roles(...)`, deja pasar
 * a cualquier usuario autenticado — este guard solo restringe por rol,
 * no reemplaza a `JwtAuthGuard`. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const rolesPermitidos = this.reflector.getAllAndOverride<RolUsuario[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!rolesPermitidos || rolesPermitidos.length === 0) return true;

    const request = context.switchToHttp().getRequest<RequestConUsuario>();
    const rol = request.usuario?.rol;
    if (!rol || !rolesPermitidos.includes(rol)) {
      throw new ForbiddenException('No tienes permiso para esta acción');
    }
    return true;
  }
}
