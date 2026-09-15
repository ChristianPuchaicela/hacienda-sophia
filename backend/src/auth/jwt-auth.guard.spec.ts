// @spec-anchor: arquitectura/autenticacion-backend
import { UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { beforeEach, describe, expect, it } from 'vitest';
import { JwtAuthGuard, type RequestConUsuario } from './jwt-auth.guard.js';

function crearContexto(request: Partial<RequestConUsuario>): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

describe('JwtAuthGuard — auditoría 2026-09-14 (cookie httpOnly, con fallback a Authorization)', () => {
  let jwt: JwtService;
  let guard: JwtAuthGuard;
  let token: string;

  beforeEach(async () => {
    jwt = new JwtService({ secret: 'test-secret' });
    guard = new JwtAuthGuard(jwt);
    token = await jwt.signAsync({ sub: 'u1', email: 'g@x.com', rol: 'GESTOR_RESERVAS' });
  });

  it('acepta un token válido en la cookie hs_staff_token', async () => {
    const request: Partial<RequestConUsuario> = { cookies: { hs_staff_token: token }, headers: {} } as any;
    const ctx = crearContexto(request);

    await expect(guard.canActivate(ctx)).resolves.toBe(true);
    expect(request.usuario?.email).toBe('g@x.com');
  });

  it('cae al header Authorization si no hay cookie (cliente no-navegador)', async () => {
    const request: Partial<RequestConUsuario> = {
      cookies: {},
      headers: { authorization: `Bearer ${token}` },
    } as any;
    const ctx = crearContexto(request);

    await expect(guard.canActivate(ctx)).resolves.toBe(true);
    expect(request.usuario?.email).toBe('g@x.com');
  });

  it('prioriza la cookie sobre el header si ambos están presentes', async () => {
    const otroToken = await jwt.signAsync({ sub: 'u2', email: 'otro@x.com', rol: 'SUPER_ADMIN' });
    const request: Partial<RequestConUsuario> = {
      cookies: { hs_staff_token: token },
      headers: { authorization: `Bearer ${otroToken}` },
    } as any;
    const ctx = crearContexto(request);

    await guard.canActivate(ctx);
    expect(request.usuario?.email).toBe('g@x.com');
  });

  it('rechaza sin cookie ni header', async () => {
    const request: Partial<RequestConUsuario> = { cookies: {}, headers: {} } as any;
    await expect(guard.canActivate(crearContexto(request))).rejects.toThrow(UnauthorizedException);
  });

  it('rechaza un token inválido/expirado', async () => {
    const request: Partial<RequestConUsuario> = { cookies: { hs_staff_token: 'no-es-un-jwt' }, headers: {} } as any;
    await expect(guard.canActivate(crearContexto(request))).rejects.toThrow(UnauthorizedException);
  });
});
