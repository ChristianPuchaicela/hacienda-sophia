// @spec-anchor: arquitectura/backend-api-eleccion
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma/client.js';

/**
 * Wrapper de NestJS sobre el PrismaClient generado. Todo módulo de negocio
 * (reservas, pagos, etc.) inyecta este servicio en vez de instanciar su
 * propio PrismaClient — así hay una sola conexión al esquema "backend" de
 * PostgreSQL para todo el proceso.
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
