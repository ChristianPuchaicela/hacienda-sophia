import type { RolUsuario } from './auth.service.js';
export declare const ROLES_KEY = "roles";
export declare const Roles: (...roles: RolUsuario[]) => import("@nestjs/common").CustomDecorator<string>;
