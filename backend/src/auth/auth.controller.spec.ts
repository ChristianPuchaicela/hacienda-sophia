// @spec-anchor: arquitectura/autenticacion-backend
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthController } from './auth.controller.js';
import { COOKIE_NOMBRE_TOKEN } from './jwt-auth.guard.js';

/** Fake mínimo de `Response` de Express — solo lo que el controller toca. */
function crearResponseFalso() {
  return {
    cookie: vi.fn(),
    clearCookie: vi.fn(),
  };
}

function crearAuthServiceFalso(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    login: vi.fn(async () => ({ accessToken: 'jwt-de-prueba', rol: 'GESTOR_RESERVAS', email: 'g@x.com' })),
    ...overrides,
  };
}

describe('AuthController — auditoría 2026-09-14 (sesión por cookie httpOnly)', () => {
  let authService: ReturnType<typeof crearAuthServiceFalso>;
  let controller: AuthController;

  beforeEach(() => {
    authService = crearAuthServiceFalso();
    controller = new AuthController(authService as any);
  });

  describe('login', () => {
    it('pone el token en una cookie httpOnly, no en el body de la respuesta', async () => {
      const res = crearResponseFalso();

      const body = await controller.login({ email: 'g@x.com', password: 'clave' }, res as any);

      expect(res.cookie).toHaveBeenCalledWith(
        COOKIE_NOMBRE_TOKEN,
        'jwt-de-prueba',
        expect.objectContaining({ httpOnly: true, sameSite: 'strict' }),
      );
      expect(body).toEqual({ rol: 'GESTOR_RESERVAS', email: 'g@x.com' });
      expect(body).not.toHaveProperty('accessToken');
    });

    it('la cookie es "Secure" solo en producción', async () => {
      const res = crearResponseFalso();
      process.env.NODE_ENV = 'production';
      try {
        await controller.login({ email: 'g@x.com', password: 'clave' }, res as any);
        expect(res.cookie.mock.calls[0][2]).toMatchObject({ secure: true });
      } finally {
        delete process.env.NODE_ENV;
      }
    });

    it('sin "Secure" fuera de producción (el stack local corre sobre HTTP)', async () => {
      const res = crearResponseFalso();
      await controller.login({ email: 'g@x.com', password: 'clave' }, res as any);
      expect(res.cookie.mock.calls[0][2]).toMatchObject({ secure: false });
    });

    it('rechaza un body sin email/password sin tocar el servicio ni la cookie', async () => {
      const res = crearResponseFalso();
      await expect(controller.login({ email: 'g@x.com' }, res as any)).rejects.toThrow(BadRequestException);
      expect(authService.login).not.toHaveBeenCalled();
      expect(res.cookie).not.toHaveBeenCalled();
    });

    it('propaga el rechazo del servicio (credenciales inválidas) sin poner cookie', async () => {
      authService.login.mockRejectedValueOnce(new UnauthorizedException('Correo o contraseña inválidos'));
      const res = crearResponseFalso();

      await expect(controller.login({ email: 'g@x.com', password: 'mala' }, res as any)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(res.cookie).not.toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('limpia la cookie de sesión', () => {
      const res = crearResponseFalso();
      const resultado = controller.logout(res as any);

      expect(res.clearCookie).toHaveBeenCalledWith(COOKIE_NOMBRE_TOKEN, expect.objectContaining({ httpOnly: true }));
      expect(resultado).toEqual({ loggedOut: true });
    });
  });

  describe('me', () => {
    it('devuelve el email/rol del usuario que dejó JwtAuthGuard en el request', () => {
      const req = { usuario: { sub: 'u1', email: 'g@x.com', rol: 'GESTOR_RESERVAS' } } as any;
      expect(controller.me(req)).toEqual({ email: 'g@x.com', rol: 'GESTOR_RESERVAS' });
    });
  });
});
