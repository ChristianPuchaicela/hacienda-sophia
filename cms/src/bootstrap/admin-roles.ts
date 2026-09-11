// @spec-anchor: cms/roles-y-permisos
import type { Core } from '@strapi/strapi';

/**
 * Roles personalizados del panel admin — ver specs/03-cms/roles-y-permisos.md.
 * "Super Admin" ya existe por defecto en Strapi (no se toca acá).
 *
 * Usa `strapi.service('admin::role' | 'admin::permission' | 'admin::content-type')`,
 * el mismo mecanismo público (no una API oficialmente documentada para
 * bootstrap de terceros, pero sí el punto de entrada estable —
 * `strapi.service(...)` — que usa el propio `@strapi/admin` para sembrar sus
 * roles por defecto "Editor"/"Author" al primer arranque; se leyó su código
 * fuente en `node_modules/@strapi/admin@5.53.0` para replicar el mismo
 * patrón) en vez de manipular las tablas `admin_roles`/`admin_permissions`
 * a mano.
 */

const CONTENT_MANAGER_ACTIONS = [
  'plugin::content-manager.explorer.read',
  'plugin::content-manager.explorer.create',
  'plugin::content-manager.explorer.update',
  'plugin::content-manager.explorer.publish',
];

/** Permisos base de Media Library — sin esto un Editor no puede subir ni ver
 * imágenes al editar un content type con campos de tipo `media` (mismo set
 * que usa el rol "Editor" por defecto de Strapi). */
const MEDIA_LIBRARY_PERMISSIONS = [
  { action: 'plugin::upload.read' },
  { action: 'plugin::upload.configure-view' },
  { action: 'plugin::upload.assets.create' },
  { action: 'plugin::upload.assets.update' },
  { action: 'plugin::upload.assets.download' },
  { action: 'plugin::upload.assets.copy-link' },
];

interface RoleDefinition {
  name: string;
  description: string;
  /** Content types (uid) donde este rol puede leer/crear/editar/publicar.
   * `[]` = rol creado pero sin permisos de content-manager todavía (ver
   * notas por rol más abajo). */
  contentTypeUids: string[];
}

/**
 * `roles-y-permisos.md` solo menciona explícitamente Institucional,
 * Experiencias, Galería, Ejemplares, Eventos y FAQ para "Editor de
 * Contenido" — Certificacion, Testimonio y PoliticaCancelacion quedan
 * fuera de esa lista literal. Es probable que sea un descuido del spec (no
 * tendría sentido que un Editor pueda publicar Experiencias pero no
 * Testimonios), pero se respeta la lista tal como está escrita en vez de
 * asumir la corrección — confirmar con el cliente y ajustar acá si
 * corresponde.
 */
const ROLES: RoleDefinition[] = [
  {
    name: 'Editor de Contenido',
    description:
      'Personal de Hacienda Sophia (marketing). Crear/editar/publicar: Institucional, Experiencias, Galería, Ejemplares, Eventos, FAQ.',
    contentTypeUids: [
      'api::institucional.institucional',
      'api::experiencia.experiencia',
      'api::galeria-item.galeria-item',
      'api::ejemplar.ejemplar',
      'api::evento.evento',
      'api::faq.faq',
    ],
  },
  {
    name: 'Gestor de Reservas',
    description:
      'Personal administrativo. Ver reservas, verificar comprobantes de transferencia, cambiar estado de pago, procesar cancelaciones.',
    // Sin permisos de content-manager todavía: `Reserva` no existe como
    // content type de Strapi (ver notas técnicas de cms/content-types — el
    // Backend/Prisma es la única fuente de verdad de ese dato). El rol se
    // crea igual como "molde" para poder asignar personal desde ya; llenar
    // sus permisos reales cuando exista la vista de verificación (depende
    // de funcionales/motor-reservas y pagos/*, todavía en draft).
    contentTypeUids: [],
  },
  {
    name: 'Solo lectura',
    description:
      'Roles futuros (ej. contador). Ver reportes de reservas y pagos, sin edición.',
    // Mismo caso que Gestor de Reservas: depende de datos de Reserva/pagos
    // que todavía no existen en Strapi.
    contentTypeUids: [],
  },
];

export async function ensureAdminRoles(strapi: Core.Strapi) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- servicios internos de @strapi/admin, sin tipos públicos.
  const roleService = strapi.service('admin::role') as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const permissionService = strapi.service('admin::permission') as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const contentTypeService = strapi.service('admin::content-type') as any;

  const allActions = permissionService.actionProvider.values();
  const contentManagerActions = allActions.filter(
    (action: { actionId: string; section: string }) =>
      action.section === 'contentTypes' && CONTENT_MANAGER_ACTIONS.includes(action.actionId),
  );

  // Todos los "subjects" (content-type uids) a los que estas acciones
  // pueden aplicar — incluye no solo `api::*` sino también `admin::*` y
  // `plugin::*` (ej. `plugin::users-permissions.user`, `admin::user`).
  // Restringir solo por prefijo `api::` dejaba esos otros subjects sin
  // filtrar (bug encontrado al verificar: Editor de Contenido terminaba con
  // permisos sobre usuarios del admin y del sitio). Hay que partir de los
  // subjects reales que devuelven las acciones, no adivinar un prefijo.
  const allContentTypeUids = Array.from(
    new Set<string>(
      contentManagerActions.flatMap((action: { subjects?: string[] }) => action.subjects ?? []),
    ),
  );

  for (const definition of ROLES) {
    const [existingRole] = await roleService.find({ name: definition.name });
    const role =
      existingRole ??
      (await roleService.create({ name: definition.name, description: definition.description }));

    if (!existingRole) {
      strapi.log.info(`[cms/roles-y-permisos] rol creado: ${definition.name}`);
    }

    if (definition.contentTypeUids.length === 0) {
      continue;
    }

    const restrictedSubjects = allContentTypeUids.filter(
      (uid) => !definition.contentTypeUids.includes(uid),
    );
    const contentTypePermissions = contentTypeService.getPermissionsWithNestedFields(
      contentManagerActions,
      { restrictedSubjects },
    );

    // `assignPermissions` compara contra lo ya asignado y solo aplica la
    // diferencia — seguro de llamar en cada arranque.
    await roleService.assignPermissions(role.id, [
      ...contentTypePermissions,
      ...MEDIA_LIBRARY_PERMISSIONS,
    ]);
  }
}
