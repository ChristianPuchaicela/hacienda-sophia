// @spec-anchor: arquitectura/backend-api-eleccion
// @spec-anchor: arquitectura/rate-limiting
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { KushkiModule } from './payments/kushki/kushki.module.js';
import { TransferenciaModule } from './payments/transferencia/transferencia.module.js';
import { ReservasModule } from './reservas/reservas.module.js';
import { CancelacionModule } from './reservas/cancelacion.module.js';
import { HealthModule } from './health/health.module.js';

@Module({
  imports: [
    // Variables de entorno (.env) disponibles en toda la app.
    ConfigModule.forRoot({ isGlobal: true }),
    // arquitectura/rate-limiting — límite global por defecto (60
    // requests/60s por IP); endpoints sensibles (login, cobro, webhook de
    // Kushki) tienen su propio límite más estricto vía @Throttle en el
    // controlador correspondiente. Storage en memoria (default) — alcanza
    // mientras el Backend corra en una sola instancia (ver
    // arquitectura/stack-y-hosting); si en el futuro se escala a varias
    // instancias, el límite por IP deja de ser preciso y hay que migrar a
    // un storage compartido (Redis) — no bloqueante ahora.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 60 }]),
    // Tareas programadas (@nestjs/schedule) — requeridas por la FSM de
    // reservas para expirar reservas pendientes de pago (pagos/fsm-reserva).
    ScheduleModule.forRoot(),
    // Acceso a PostgreSQL (esquema "backend") vía Prisma, disponible en
    // cualquier módulo de negocio sin volver a importar PrismaModule.
    PrismaModule,
    // Login y roles del Backend (arquitectura/autenticacion-backend) —
    // global, guards disponibles en cualquier módulo sin re-importar.
    AuthModule,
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
    // arquitectura/operacion-produccion — GET /health para monitoreo externo.
    HealthModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // arquitectura/rate-limiting — corre en cada request de toda la app;
    // los controladores solo necesitan @Throttle para AJUSTAR el límite
    // por defecto, no para activarlo.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
