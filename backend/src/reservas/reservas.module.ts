// @spec-anchor: funcionales/motor-reservas
import { Module } from '@nestjs/common';
import { StrapiService } from '../cms/strapi.service.js';
import { ConfirmacionEmailService } from './email/confirmacion-email.service.js';
import { ReservasController } from './reservas.controller.js';
import { ReservasService } from './reservas.service.js';

@Module({
  controllers: [ReservasController],
  providers: [ReservasService, StrapiService, ConfirmacionEmailService],
  exports: [ReservasService],
})
export class ReservasModule {}
