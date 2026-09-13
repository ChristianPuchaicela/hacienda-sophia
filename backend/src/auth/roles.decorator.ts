// @spec-anchor: arquitectura/autenticacion-backend
import { SetMetadata } from '@nestjs/common';
import type { RolUsuario } from './auth.service.js';

export const ROLES_KEY = 'roles';

/** Marca qué roles pueden llamar un endpoint — `RolesGuard` lee esto.
 * Requiere `JwtAuthGuard` antes en la cadena de guards (necesita
 * `request.usuario` ya poblado). */
export const Roles = (...roles: RolUsuario[]) => SetMetadata(ROLES_KEY, roles);
