var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AuthService_1;
import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
const RONDAS_BCRYPT = 12;
const EXPIRACION_TOKEN = '8h';
let AuthService = AuthService_1 = class AuthService {
    prisma;
    jwt;
    logger = new Logger(AuthService_1.name);
    constructor(prisma, jwt) {
        this.prisma = prisma;
        this.jwt = jwt;
    }
    async onModuleInit() {
        const email = process.env.SUPER_ADMIN_EMAIL;
        const password = process.env.SUPER_ADMIN_PASSWORD;
        if (!email || !password) {
            this.logger.warn('SUPER_ADMIN_EMAIL/SUPER_ADMIN_PASSWORD no configurados: no se creó ningún usuario inicial.');
            return;
        }
        const existente = await this.prisma.usuario.findUnique({ where: { email } });
        if (existente)
            return;
        await this.prisma.usuario.create({
            data: {
                email,
                passwordHash: await hash(password, RONDAS_BCRYPT),
                rol: 'SUPER_ADMIN',
            },
        });
        this.logger.log(`Usuario Super Admin inicial creado: ${email}`);
    }
    async login(email, password) {
        const usuario = await this.prisma.usuario.findUnique({ where: { email } });
        if (!usuario || !(await compare(password, usuario.passwordHash))) {
            throw new UnauthorizedException('Correo o contraseña inválidos');
        }
        const payload = { sub: usuario.id, email: usuario.email, rol: usuario.rol };
        const accessToken = await this.jwt.signAsync(payload, { expiresIn: EXPIRACION_TOKEN });
        return { accessToken, rol: usuario.rol, email: usuario.email };
    }
};
AuthService = AuthService_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService,
        JwtService])
], AuthService);
export { AuthService };
//# sourceMappingURL=auth.service.js.map