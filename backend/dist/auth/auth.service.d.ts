import { OnModuleInit } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
export type RolUsuario = 'SUPER_ADMIN' | 'GESTOR_RESERVAS';
export interface TokenPayload {
    sub: string;
    email: string;
    rol: RolUsuario;
}
export declare class AuthService implements OnModuleInit {
    private readonly prisma;
    private readonly jwt;
    private readonly logger;
    constructor(prisma: PrismaService, jwt: JwtService);
    onModuleInit(): Promise<void>;
    login(email: string, password: string): Promise<{
        accessToken: string;
        rol: string;
        email: string;
    }>;
}
