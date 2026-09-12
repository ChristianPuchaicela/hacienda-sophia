var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var StrapiService_1;
import { Injectable, Logger } from '@nestjs/common';
let StrapiService = StrapiService_1 = class StrapiService {
    logger = new Logger(StrapiService_1.name);
    baseUrl = process.env.STRAPI_URL ?? 'http://localhost:1337';
    async getCapacidadExperiencia(id) {
        const data = await this.fetchOne(`/api/experiencias/${id}`);
        if (!data)
            return null;
        return {
            capacidad: data.capacidad_maxima,
            disponible: data.disponible === true && data.estado === 'activa',
            precioUsd: data.precio,
        };
    }
    async getCapacidadEvento(id) {
        const data = await this.fetchOne(`/api/eventos/${id}`);
        if (!data)
            return null;
        const cupo = data.cupo;
        return {
            capacidad: cupo ?? Number.POSITIVE_INFINITY,
            disponible: data.estado === 'proximo' || data.estado === 'en-curso',
            precioUsd: data.precio ?? 0,
        };
    }
    async getPoliticaCancelacion() {
        const data = await this.fetchOne('/api/politica-cancelacion?populate=plazos_horas');
        const plazos = data?.plazos_horas;
        if (!plazos)
            return null;
        return {
            reembolsoCompletoHoras: plazos.reembolso_completo_horas,
            reembolsoParcialHoras: plazos.reembolso_parcial_horas,
            reembolsoParcialPorcentaje: plazos.reembolso_parcial_porcentaje,
            verificacionSlaHorasHabiles: plazos.verificacion_sla_horas_habiles,
        };
    }
    async fetchOne(path) {
        try {
            const res = await fetch(`${this.baseUrl}${path}`, {
                headers: { Accept: 'application/json' },
            });
            if (!res.ok) {
                this.logger.warn(`Strapi ${path} respondió ${res.status}`);
                return null;
            }
            const json = (await res.json());
            return json.data;
        }
        catch (error) {
            this.logger.warn(`No se pudo contactar Strapi en ${path}: ${String(error)}`);
            return null;
        }
    }
};
StrapiService = StrapiService_1 = __decorate([
    Injectable()
], StrapiService);
export { StrapiService };
//# sourceMappingURL=strapi.service.js.map