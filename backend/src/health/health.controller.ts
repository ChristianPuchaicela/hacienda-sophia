// @spec-anchor: arquitectura/operacion-produccion
import { Controller, Get, HttpCode, Logger, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

export interface HealthResultado {
  status: 'ok' | 'degraded';
  postgres: boolean;
  strapi: boolean;
}

/** Milisegundos que se espera a Strapi antes de darlo por caído — un
 * healthcheck no debe quedarse colgado esperando un servicio lento. */
const TIMEOUT_STRAPI_MS = 2_000;

/**
 * arquitectura/operacion-produccion — endpoint público de bajo costo para
 * un monitor externo de uptime (UptimeRobot/Better Stack/similar). Antes
 * de esto, `GET /` (AppController, "Hello World" del scaffold) era el
 * único endpoint raíz — no reporta nada sobre salud real, solo que el
 * proceso responde.
 */
@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);
  private readonly strapiUrl = process.env.STRAPI_URL ?? 'http://localhost:1337';

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Postgres caído es fatal (nada del Backend funciona sin base de datos)
   * → 503. Strapi caído es degradado, no fatal — el Backend sigue
   * sirviendo `/reservas` sobre datos ya persistidos, solo pierde la
   * capacidad de verificar disponibilidad/precio contra el CMS (ver
   * `StrapiService`) → 200 con `status: 'degraded'`, para que un monitor
   * no dispare una alerta de "sitio caído" cuando en realidad solo el
   * CMS lo está.
   */
  @Get()
  @HttpCode(200)
  async check(): Promise<HealthResultado> {
    const postgres = await this.chequearPostgres();
    if (!postgres) {
      throw new ServiceUnavailableException({ status: 'down', postgres: false, strapi: false });
    }
    const strapi = await this.chequearStrapi();
    return { status: strapi ? 'ok' : 'degraded', postgres, strapi };
  }

  private async chequearPostgres(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      this.logger.error(`Healthcheck: Postgres no responde: ${String(error)}`);
      return false;
    }
  }

  private async chequearStrapi(): Promise<boolean> {
    try {
      const res = await fetch(`${this.strapiUrl}/api/politica-cancelacion`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(TIMEOUT_STRAPI_MS),
      });
      // Cualquier respuesta HTTP (incluso un 403/404 de permisos) prueba
      // que Strapi está arriba y respondiendo — solo un error de red/timeout
      // cuenta como caído.
      return res.status < 500;
    } catch (error) {
      this.logger.warn(`Healthcheck: Strapi no responde: ${String(error)}`);
      return false;
    }
  }
}
