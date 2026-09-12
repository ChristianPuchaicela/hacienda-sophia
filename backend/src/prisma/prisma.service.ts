// @spec-anchor: arquitectura/backend-api-eleccion
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

/**
 * Wrapper de NestJS sobre el PrismaClient generado. Todo módulo de negocio
 * (reservas, pagos, etc.) inyecta este servicio en vez de instanciar su
 * propio PrismaClient — así hay una sola conexión al esquema "backend" de
 * PostgreSQL para todo el proceso.
 *
 * El generador "prisma-client" de Prisma 7 (ver prisma/schema.prisma) ya no
 * trae un motor nativo embebido: el PrismaClient se instancia sin opciones
 * si no se le pasa un driver adapter explícito, y eso hace que Nest tire
 * PrismaClientInitializationError al arrancar. Por eso se construye acá con
 * @prisma/adapter-pg en vez de dejar que Nest llame al constructor vacío.
 *
 * El `?schema=backend` de DATABASE_URL es una convención del motor de
 * consultas clásico de Prisma — `pg` (y por lo tanto `@prisma/adapter-pg`,
 * que le pasa la connection string tal cual a `pg.Pool`) no lo interpreta,
 * así que sin más, todas las consultas caían en el esquema `public` (que
 * no tiene ninguna tabla) en vez de `backend`. `PrismaPg` sí acepta el
 * schema, pero como una opción aparte (segundo argumento del
 * constructor) — hay que parsearlo de la URL nosotros mismos.
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const connectionString = process.env.DATABASE_URL;
    const schema = connectionString
      ? new URL(connectionString).searchParams.get('schema') ?? undefined
      : undefined;
    const adapter = new PrismaPg({ connectionString }, { schema });
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
