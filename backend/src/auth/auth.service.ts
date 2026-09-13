// @spec-anchor: arquitectura/autenticacion-backend
import { Injectable, Logger, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';

const RONDAS_BCRYPT = 12;
/** Duración del token — sesión de staff, no de cliente final. */
const EXPIRACION_TOKEN = '8h';

export type RolUsuario = 'SUPER_ADMIN' | 'GESTOR_RESERVAS';

export interface TokenPayload {
  sub: string;
  email: string;
  rol: RolUsuario;
}

/**
 * Login del Backend API para staff (Gestor de Reservas, Super Admin) —
 * ver specs/01-arquitectura/autenticacion-backend.md. Tabla `Usuario`
 * propia (esquema `backend`), separada de los usuarios/roles de Strapi:
 * son paneles y audiencias distintas, y la API admin de Strapi no es
 * pública/estable para integrarse desde otro servicio (ver justificación
 * en el spec).
 */
@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  /**
   * Crea el primer Super Admin desde variables de entorno si todavía no
   * existe (idempotente — sin esto, nadie podría loguearse nunca: no hay
   * ningún endpoint para "registrarse" a propósito, un staff no es un
   * visitante del sitio). Sin `SUPER_ADMIN_EMAIL`/`SUPER_ADMIN_PASSWORD`
   * configurados, no crea nada y solo lo loguea — igual que el resto de
   * los "TODO: el cliente no ha entregado X" de este proyecto, pero acá
   * es una credencial que el equipo de desarrollo define, no el cliente.
   */
  async onModuleInit(): Promise<void> {
    const email = process.env.SUPER_ADMIN_EMAIL;
    const password = process.env.SUPER_ADMIN_PASSWORD;
    if (!email || !password) {
      this.logger.warn(
        'SUPER_ADMIN_EMAIL/SUPER_ADMIN_PASSWORD no configurados: no se creó ningún usuario inicial.',
      );
      return;
    }

    const existente = await this.prisma.usuario.findUnique({ where: { email } });
    if (existente) return;

    await this.prisma.usuario.create({
      data: {
        email,
        passwordHash: await hash(password, RONDAS_BCRYPT),
        rol: 'SUPER_ADMIN',
      },
    });
    this.logger.log(`Usuario Super Admin inicial creado: ${email}`);
  }

  async login(email: string, password: string): Promise<{ accessToken: string; rol: string; email: string }> {
    const usuario = await this.prisma.usuario.findUnique({ where: { email } });
    // Mismo mensaje exista o no el correo — no confirmar cuáles existen.
    if (!usuario || !(await compare(password, usuario.passwordHash))) {
      throw new UnauthorizedException('Correo o contraseña inválidos');
    }

    const payload: TokenPayload = { sub: usuario.id, email: usuario.email, rol: usuario.rol };
    const accessToken = await this.jwt.signAsync(payload, { expiresIn: EXPIRACION_TOKEN });
    return { accessToken, rol: usuario.rol, email: usuario.email };
  }
}
