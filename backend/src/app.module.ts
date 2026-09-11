// @spec-anchor: arquitectura/backend-api-eleccion
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [
    // Variables de entorno (.env) disponibles en toda la app.
    ConfigModule.forRoot({ isGlobal: true }),
    // Tareas programadas (@nestjs/schedule) — requeridas por la FSM de
    // reservas para expirar reservas pendientes de pago (pagos/fsm-reserva).
    ScheduleModule.forRoot(),
    // Acceso a PostgreSQL (esquema "backend") vía Prisma, disponible en
    // cualquier módulo de negocio sin volver a importar PrismaModule.
    PrismaModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
