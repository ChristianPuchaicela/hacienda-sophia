// @spec-anchor: arquitectura/autenticacion-backend
import { ForbiddenException, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { describe, expect, it } from 'vitest';
import { RolesGuard } from './roles.guard.js';
import type { RequestConUsuario } from './jwt-auth.guard.js';

function crearContexto(usuario: RequestConUsuario['usuario'], rolesRequeridos: unknown): ExecutionContext {
  const request: RequestConUsuario = { usuario } as RequestConUsuario;
  return {
    switchToHttp: () => ({ getRequest: () => request }),
    getHandler: () => rolesRequeridos,
    getClass: () => undefined,
  } as unknown as ExecutionContext;
}

function crearReflectorFalso(rolesRequeridos: string[] | undefined) {
  return { getAllAndOverride: () => rolesRequeridos } as unknown as Reflector;
}

describe('RolesGuard', () => {
  it('deja pasar si el endpoint no tiene @Roles(...)', () => {
    const guard = new RolesGuard(crearReflectorFalso(undefined));
    const ctx = crearContexto(undefined, undefined);
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('deja pasar a un usuario con un rol permitido', () => {
    const guard = new RolesGuard(crearReflectorFalso(['GESTOR_RESERVAS', 'SUPER_ADMIN']));
    const ctx = crearContexto({ sub: 'u1', email: 'g@x.com', rol: 'GESTOR_RESERVAS' }, undefined);
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('rechaza a un usuario autenticado pero con un rol no permitido', () => {
    const guard = new RolesGuard(crearReflectorFalso(['SUPER_ADMIN']));
    const ctx = crearContexto({ sub: 'u1', email: 'g@x.com', rol: 'GESTOR_RESERVAS' }, undefined);
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('rechaza si no hay usuario en el request (JwtAuthGuard no corrió o falló)', () => {
    const guard = new RolesGuard(crearReflectorFalso(['GESTOR_RESERVAS']));
    const ctx = crearContexto(undefined, undefined);
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });
});
