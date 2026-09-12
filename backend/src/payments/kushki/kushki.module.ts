// @spec-anchor: pagos/kushki
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ReservasModule } from '../../reservas/reservas.module.js';
import kushkiConfig from './kushki.config.js';
import { KushkiController } from './kushki.controller.js';
import { KushkiService } from './kushki.service.js';

@Module({
  imports: [ConfigModule.forFeature(kushkiConfig), ReservasModule],
  controllers: [KushkiController],
  providers: [KushkiService],
  exports: [KushkiService],
})
export class KushkiModule {}
