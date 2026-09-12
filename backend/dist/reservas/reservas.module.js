var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { StrapiService } from '../cms/strapi.service.js';
import { ConfirmacionEmailService } from './email/confirmacion-email.service.js';
import { ReservasController } from './reservas.controller.js';
import { ReservasService } from './reservas.service.js';
let ReservasModule = class ReservasModule {
};
ReservasModule = __decorate([
    Module({
        controllers: [ReservasController],
        providers: [ReservasService, StrapiService, ConfirmacionEmailService],
        exports: [ReservasService, StrapiService],
    })
], ReservasModule);
export { ReservasModule };
//# sourceMappingURL=reservas.module.js.map