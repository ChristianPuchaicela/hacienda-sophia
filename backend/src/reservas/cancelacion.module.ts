// @spec-anchor: pagos/cancelacion-y-reembolsos
import { Module } from '@nestjs/common';
import { KushkiModule } from '../payments/kushki/kushki.module.js';
import { CancelacionController } from './cancelacion.controller.js';
import { CancelacionService } from './cancelacion.service.js';
import { ReservasModule } from './reservas.module.js';

// Módulo separado (no vive dentro de ReservasModule) para evitar un ciclo:
// KushkiModule ya importa ReservasModule (para el webhook de PAG-003), así
// que si ReservasModule importara KushkiModule de vuelta sería circular.
// Este módulo importa ambos sin que ninguno de los dos dependa de él.
@Module({
  imports: [ReservasModule, KushkiModule],
  controllers: [CancelacionController],
  providers: [CancelacionService],
  exports: [CancelacionService],
})
export class CancelacionModule {}
