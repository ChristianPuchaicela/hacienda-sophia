// @spec-anchor: arquitectura/backend-api-eleccion
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { KushkiModule } from './payments/kushki/kushki.module.js';
import { TransferenciaModule } from './payments/transferencia/transferencia.module.js';
import { ReservasModule } from './reservas/reservas.module.js';
import { CancelacionModule } from './reservas/cancelacion.module.js';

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
    // Pasarela de pago con tarjeta (pagos/kushki), en ambiente sandbox
    // mientras el cliente entrega las credenciales reales de su comercio.
    KushkiModule,
    // Pago por transferencia bancaria (pagos/transferencia-bancaria), con
    // datos de cuenta placeholder mientras el cliente los entrega.
    TransferenciaModule,
    // Motor de reservas (funcionales/motor-reservas) — el registro de
    // Reserva real que pagos/kushki y pagos/transferencia-bancaria
    // actualizan a través de pagos/fsm-reserva.
    ReservasModule,
    // Cancelaciones y reembolsos (pagos/cancelacion-y-reembolsos).
    CancelacionModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
