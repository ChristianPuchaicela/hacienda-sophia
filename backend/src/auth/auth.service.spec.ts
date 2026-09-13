// @spec-anchor: arquitectura/autenticacion-backend
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash } from 'bcryptjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from './auth.service.js';

function crearPrismaFalso() {
  const usuarios = new Map<string, any>();
  return {
    usuario: {
      findUnique: vi.fn(async ({ where: { email } }: any) => usuarios.get(email) ?? null),
      create: vi.fn(async ({ data }: any) => {
        const fila = { id: `usuario-${usuarios.size + 1}`, ...data };
        usuarios.set(data.email, fila);
        return fila;
      }),
    },
    _usuarios: usuarios,
  };
}

describe('AuthService', () => {
  let prisma: ReturnType<typeof crearPrismaFalso>;
  let jwt: JwtService;
  let service: AuthService;

  beforeEach(() => {
    prisma = crearPrismaFalso();
    jwt = new JwtService({ secret: 'test-secret' });
    service = new AuthService(prisma as any, jwt);
  });

  afterEach(() => {
    // No dejar que SUPER_ADMIN_EMAIL/PASSWORD se filtre a otros archivos
    // de test que corran en el mismo worker de Vitest.
    delete process.env.SUPER_ADMIN_EMAIL;
    delete process.env.SUPER_ADMIN_PASSWORD;
  });

  describe('onModuleInit — semilla del primer Super Admin', () => {
    it('no crea nada si faltan las variables de entorno', async () => {
      delete process.env.SUPER_ADMIN_EMAIL;
      delete process.env.SUPER_ADMIN_PASSWORD;
      await service.onModuleInit();
      expect(prisma.usuario.create).not.toHaveBeenCalled();
    });

    it('crea el Super Admin inicial con la contraseña hasheada', async () => {
      process.env.SUPER_ADMIN_EMAIL = 'admin@haciendasophia.com';
      process.env.SUPER_ADMIN_PASSWORD = 'clave-super-secreta';
      await service.onModuleInit();

      const creado = prisma._usuarios.get('admin@haciendasophia.com');
      expect(creado.rol).toBe('SUPER_ADMIN');
      expect(creado.passwordHash).not.toBe('clave-super-secreta');
      expect(creado.passwordHash.startsWith('$2')).toBe(true); // formato bcrypt
    });

    it('es idempotente: no crea un segundo usuario si el correo ya existe', async () => {
      process.env.SUPER_ADMIN_EMAIL = 'admin@haciendasophia.com';
      process.env.SUPER_ADMIN_PASSWORD = 'clave-super-secreta';
      await service.onModuleInit();
      await service.onModuleInit();
      expect(prisma.usuario.create).toHaveBeenCalledOnce();
    });
  });

  describe('login', () => {
    beforeEach(async () => {
      prisma._usuarios.set('gestor@haciendasophia.com', {
        id: 'u1',
        email: 'gestor@haciendasophia.com',
        passwordHash: await hash('clave-correcta', 12),
        rol: 'GESTOR_RESERVAS',
      });
    });

    it('con credenciales correctas, devuelve un token verificable con el rol correcto', async () => {
      const resultado = await service.login('gestor@haciendasophia.com', 'clave-correcta');
      expect(resultado.rol).toBe('GESTOR_RESERVAS');

      const payload = await jwt.verifyAsync(resultado.accessToken);
      expect(payload.email).toBe('gestor@haciendasophia.com');
      expect(payload.rol).toBe('GESTOR_RESERVAS');
    });

    it('rechaza con la contraseña incorrecta', async () => {
      await expect(service.login('gestor@haciendasophia.com', 'clave-mala')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('rechaza con un correo que no existe (mismo mensaje que contraseña incorrecta)', async () => {
      await expect(service.login('nadie@haciendasophia.com', 'lo-que-sea')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
