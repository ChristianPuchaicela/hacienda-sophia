// @spec-anchor: funcionales/motor-reservas
import { Module } from '@nestjs/common';
import { StrapiService } from '../cms/strapi.service.js';
import { ConfirmacionEmailService } from './email/confirmacion-email.service.js';
import { ReservasController } from './reservas.controller.js';
import { ReservasService } from './reservas.service.js';

@Module({
  controllers: [ReservasController],
  providers: [ReservasService, StrapiService, ConfirmacionEmailService],
  // StrapiService también se exporta: CancelacionModule (pagos/cancelacion-y-reembolsos)
  // lo necesita para leer PoliticaCancelacion sin instanciarlo por su cuenta.
  // ConfirmacionEmailService se exporta desde la auditoría 2026-09-14:
  // KushkiModule (que ya importa este módulo por ReservasService) la
  // necesita para notificar un webhook cuyo `resultado` terminó en
  // 'error' (arquitectura/operacion-produccion).
  exports: [ReservasService, StrapiService, ConfirmacionEmailService],
})
export class ReservasModule {}
