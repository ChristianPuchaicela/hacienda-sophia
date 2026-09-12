// @spec-anchor: pagos/transferencia-bancaria
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ReservasModule } from '../../reservas/reservas.module.js';
import transferenciaConfig from './transferencia.config.js';
import { TransferenciaController } from './transferencia.controller.js';
import { TransferenciaService } from './transferencia.service.js';

@Module({
  imports: [ConfigModule.forFeature(transferenciaConfig), ReservasModule],
  controllers: [TransferenciaController],
  providers: [TransferenciaService],
  exports: [TransferenciaService],
})
export class TransferenciaModule {}
