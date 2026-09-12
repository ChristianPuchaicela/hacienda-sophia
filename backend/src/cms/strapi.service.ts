// @spec-anchor: funcionales/motor-reservas
import { Injectable, Logger } from '@nestjs/common';

/**
 * Cliente mínimo de solo lectura contra la REST API pública de Strapi
 * (mismo host que usa el frontend — ver frontend/src/lib/cms/client.ts,
 * mismo estilo "flat" de respuesta de Strapi v5, sin `attributes`
 * anidado). El Backend lo necesita para conocer la capacidad de una
 * Experiencia/Evento al verificar disponibilidad (RF-007) — es la única
 * razón por la que el Backend le habla a Strapi; el resto del contenido
 * lo consume directo el frontend.
 *
 * Los métodos reciben el `documentId` (string) del content type, no su
 * `id` numérico: en Strapi v5 (Document Service), `GET /api/<tipo>/:id`
 * solo resuelve por `documentId` — el `id` numérico da 404 en esa ruta
 * (confirmado en vivo contra un Strapi real al implementar este spec).
 */
@Injectable()
export class StrapiService {
  private readonly logger = new Logger(StrapiService.name);
  private readonly baseUrl = process.env.STRAPI_URL ?? 'http://localhost:1337';

  /**
   * Capacidad, disponibilidad y precio — este último es la razón de más
   * peso para pedirlo siempre acá: el monto de una Reserva se calcula acá
   * (precio × personas) y nunca se confía en un monto que mande el
   * cliente, que podría manipularlo antes de pagar.
   */
  async getCapacidadExperiencia(id: string): Promise<CapacidadCms | null> {
    const data = await this.fetchOne(`/api/experiencias/${id}`);
    if (!data) return null;
    return {
      capacidad: data.capacidad_maxima as number,
      disponible: data.disponible === true && data.estado === 'activa',
      precioUsd: data.precio as number,
    };
  }

  async getCapacidadEvento(id: string): Promise<CapacidadCms | null> {
    const data = await this.fetchOne(`/api/eventos/${id}`);
    if (!data) return null;
    const cupo = data.cupo as number | null;
    return {
      // Evento.cupo no es `required` en el content type — sin cupo
      // definido, se trata como "sin límite declarado" (no bloquea).
      capacidad: cupo ?? Number.POSITIVE_INFINITY,
      disponible: data.estado === 'proximo' || data.estado === 'en-curso',
      precioUsd: (data.precio as number | null) ?? 0,
    };
  }

  /**
   * pagos/cancelacion-y-reembolsos (POL-001..003, PAG-008) — plazos
   * configurables por el Gestor de Reservas vía Strapi (single type
   * `PoliticaCancelacion`, componente `plazos_horas`), nunca hardcodeados
   * en el Backend (criterio de aceptación del spec).
   */
  async getPoliticaCancelacion(): Promise<PoliticaCancelacionCms | null> {
    const data = await this.fetchOne('/api/politica-cancelacion?populate=plazos_horas');
    const plazos = data?.plazos_horas as Record<string, unknown> | undefined;
    if (!plazos) return null;
    return {
      reembolsoCompletoHoras: plazos.reembolso_completo_horas as number,
      reembolsoParcialHoras: plazos.reembolso_parcial_horas as number,
      reembolsoParcialPorcentaje: plazos.reembolso_parcial_porcentaje as number,
      verificacionSlaHorasHabiles: plazos.verificacion_sla_horas_habiles as number,
    };
  }

  private async fetchOne(path: string): Promise<Record<string, unknown> | null> {
    try {
      const res = await fetch(`${this.baseUrl}${path}`, {
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        this.logger.warn(`Strapi ${path} respondió ${res.status}`);
        return null;
      }
      const json = (await res.json()) as { data: Record<string, unknown> | null };
      return json.data;
    } catch (error) {
      this.logger.warn(`No se pudo contactar Strapi en ${path}: ${String(error)}`);
      return null;
    }
  }
}

export interface CapacidadCms {
  capacidad: number;
  disponible: boolean;
  precioUsd: number;
}

export interface PoliticaCancelacionCms {
  reembolsoCompletoHoras: number;
  reembolsoParcialHoras: number;
  reembolsoParcialPorcentaje: number;
  verificacionSlaHorasHabiles: number;
}
