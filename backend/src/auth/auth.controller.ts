// @spec-anchor: arquitectura/autenticacion-backend
// @spec-anchor: arquitectura/rate-limiting
import { BadRequestException, Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { AuthService } from './auth.service.js';
import { COOKIE_NOMBRE_TOKEN, JwtAuthGuard, type RequestConUsuario } from './jwt-auth.guard.js';

/** Duración de la cookie — debe coincidir con `EXPIRACION_TOKEN` del JWT
 * en auth.service.ts (8h); si divergen, la cookie podría sobrevivir a un
 * token ya expirado (inofensivo, el guard lo rechaza igual) o expirar
 * antes que el token (fuerza un re-login innecesario). */
const COOKIE_MAX_AGE_MS = 8 * 60 * 60 * 1000;

/** auditoría 2026-09-14: opciones de la cookie httpOnly del JWT de sesión
 * de staff — antes vivía en `localStorage` del Frontend (robable por
 * cualquier XSS del sitio). `secure` solo en producción: en desarrollo
 * el stack corre sobre HTTP (`http://localhost`), y una cookie `Secure`
 * ahí simplemente nunca se manda. `SameSite=Strict` alcanza porque
 * frontend/backend son siempre el mismo "site" (mismo dominio
 * registrable, distinto subdominio/puerto) — ver nota en el spec. */
function opcionesCookie() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    path: '/',
  };
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** arquitectura/rate-limiting — más estricto que el límite global: frena
   * fuerza bruta de contraseña (no hay bloqueo de cuenta ni captcha). */
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('login')
  async login(@Body() body: unknown, @Res({ passthrough: true }) res: Response) {
    const { email, password } = (body as { email?: unknown; password?: unknown }) ?? {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      throw new BadRequestException('email y password son requeridos');
    }
    const { accessToken, rol, email: correo } = await this.authService.login(email, password);
    res.cookie(COOKIE_NOMBRE_TOKEN, accessToken, { ...opcionesCookie(), maxAge: COOKIE_MAX_AGE_MS });
    // Nunca devolver `accessToken` en el body — vive solo en la cookie
    // httpOnly (ver nota de la auditoría en el spec). El body alcanza
    // para que el Frontend sepa quién inició sesión sin leer la cookie.
    return { rol, email: correo };
  }

  /** auditoría 2026-09-14 — antes no existía ninguna forma de cerrar
   * sesión desde el servidor; el Frontend solo borraba su copia en
   * `localStorage`, que ya no existe (JS no puede borrar una cookie
   * httpOnly). Público: cerrar sesión nunca debería exigir estar logueado. */
  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(COOKIE_NOMBRE_TOKEN, opcionesCookie());
    return { loggedOut: true };
  }

  /** auditoría 2026-09-14 — reemplaza el chequeo síncrono que hacía el
   * Frontend leyendo `localStorage` (imposible con una cookie httpOnly:
   * JS no puede leer su valor). El panel de staff pregunta acá si hay
   * una sesión válida y, de paso, obtiene el rol para la UI. */
  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Req() req: RequestConUsuario) {
    return { email: req.usuario!.email, rol: req.usuario!.rol };
  }
}
