var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ReservasModule } from '../../reservas/reservas.module.js';
import transferenciaConfig from './transferencia.config.js';
import { TransferenciaController } from './transferencia.controller.js';
import { TransferenciaService } from './transferencia.service.js';
let TransferenciaModule = class TransferenciaModule {
};
TransferenciaModule = __decorate([
    Module({
        imports: [ConfigModule.forFeature(transferenciaConfig), ReservasModule],
        controllers: [TransferenciaController],
        providers: [TransferenciaService],
        exports: [TransferenciaService],
    })
], TransferenciaModule);
export { TransferenciaModule };
//# sourceMappingURL=transferencia.module.js.map