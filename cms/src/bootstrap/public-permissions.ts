// @spec-anchor: cms/content-types
import type { Core } from '@strapi/strapi';

/**
 * Content types que el frontend consume sin autenticación (ver
 * frontend/src/lib/cms/) y las acciones REST que necesitan estar
 * habilitadas para el rol "Public" de Users & Permissions. Sin esto, la API
 * responde 403 aunque el contenido esté publicado — el mismo síntoma que
 * "Strapi todavía no tiene el content type", así que es fácil pasarlo por
 * alto. `politica-cancelacion` se deja pública a propósito: el texto de la
 * política de cancelación es información de cara al cliente, no sensible.
 *
 * `reserva` no aparece acá — ver notas técnicas en
 * specs/03-cms/content-types.md sobre por qué ese content type no se creó
 * en Strapi todavía.
 */
const PUBLIC_READ_PERMISSIONS: Record<string, string[]> = {
  'api::institucional.institucional': ['find'],
  'api::politica-cancelacion.politica-cancelacion': ['find'],
  'api::galeria-item.galeria-item': ['find', 'findOne'],
  'api::experiencia.experiencia': ['find', 'findOne'],
  'api::evento.evento': ['find', 'findOne'],
  'api::ejemplar.ejemplar': ['find', 'findOne'],
  'api::certificacion.certificacion': ['find', 'findOne'],
  'api::faq.faq': ['find', 'findOne'],
  'api::testimonio.testimonio': ['find', 'findOne'],
};

export async function grantPublicReadPermissions(strapi: Core.Strapi) {
  const publicRole = await strapi
    .query('plugin::users-permissions.role')
    .findOne({ where: { type: 'public' } });

  if (!publicRole) {
    strapi.log.warn('[cms/content-types] rol "Public" no encontrado — no se pudieron otorgar permisos de lectura.');
    return;
  }

  for (const [controller, actions] of Object.entries(PUBLIC_READ_PERMISSIONS)) {
    for (const action of actions) {
      const actionId = `${controller}.${action}`;

      const existing = await strapi
        .query('plugin::users-permissions.permission')
        .findOne({ where: { action: actionId, role: publicRole.id } });

      if (!existing) {
        await strapi.query('plugin::users-permissions.permission').create({
          data: { action: actionId, role: publicRole.id },
        });
        strapi.log.info(`[cms/content-types] permiso público habilitado: ${actionId}`);
      }
    }
  }
}
