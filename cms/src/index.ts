// @spec-anchor: cms/content-types
// @spec-anchor: cms/roles-y-permisos
import type { Core } from '@strapi/strapi';
import { grantPublicReadPermissions } from './bootstrap/public-permissions';
import { ensureAdminRoles } from './bootstrap/admin-roles';

export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await grantPublicReadPermissions(strapi);
    await ensureAdminRoles(strapi);
  },
};
