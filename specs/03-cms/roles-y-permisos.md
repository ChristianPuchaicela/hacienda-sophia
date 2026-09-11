---
id: N/A
anchor: cms/roles-y-permisos
title: Roles y permisos en Strapi
status: implementado
domain: cms
depends_on: [SP-008]
code_paths: ["cms/src/bootstrap/admin-roles.ts"]
test_paths: []
---

## Descripción

| Rol | Descripción | Permisos |
|---|---|---|
| Super Admin | Equipo de desarrollo | Acceso total, incluida configuración del sistema |
| Editor de Contenido | Personal de Hacienda Sophia (marketing) | Crear/editar/publicar: Institucional, Experiencias, Galería, Ejemplares, Eventos, FAQ |
| Gestor de Reservas | Personal administrativo | Ver reservas, verificar comprobantes de transferencia, cambiar estado de pago, procesar cancelaciones |
| Solo lectura | Roles futuros (ej. contador) | Ver reportes de reservas y pagos, sin edición |

## Criterios de aceptación

- Un Editor de Contenido no puede ver ni modificar el content type `Reserva` (solo lectura de verificación reservada al rol Gestor de Reservas).

## Notas técnicas

**Estado de la implementación:** los 3 roles personalizados se crean y se
mantienen sincronizados en cada arranque de Strapi vía
`cms/src/bootstrap/admin-roles.ts` (llamado desde `cms/src/index.ts`, junto
al bootstrap de `cms/content-types`). "Super Admin" no se toca — ya existe
por defecto en Strapi.

- **Editor de Contenido:** create/read/update/publish (sin delete, no está
  en la descripción de este spec) sobre exactamente los content types que
  lista la tabla de arriba — `Institucional`, `Experiencia`, `GaleriaItem`,
  `Ejemplar`, `Evento`, `FAQ` — más los permisos de Media Library
  necesarios para subir imágenes. **`Certificacion`, `Testimonio` y
  `PoliticaCancelacion` quedan fuera** porque la tabla de este spec no los
  menciona explícitamente para este rol; es probable que sea un descuido
  (no tendría sentido que el Editor pueda publicar una Experiencia pero no
  un Testimonio) — confirmar con el cliente y, si corresponde, agregarlos a
  `contentTypeUids` en `admin-roles.ts`.
- **Gestor de Reservas** y **Solo lectura:** los roles existen (para poder
  asignar personal desde ya) pero **sin ningún permiso de content-manager
  todavía** — su alcance completo es sobre `Reserva`, que no existe como
  content type de Strapi (ver notas técnicas de `cms/content-types`).
  Llenar `contentTypeUids`/permisos reales cuando exista la vista de
  verificación de reservas (depende de `funcionales/motor-reservas` y
  `pagos/*`, todavía `draft`).
- El criterio de aceptación sobre `Reserva` se cumple hoy porque el content
  type no existe en absoluto — no hay nada que ver ni modificar. Revisar de
  nuevo cuando `Reserva` (o su vista de verificación) exista.

**Bug real encontrado y corregido durante la implementación:** el primer
intento de calcular qué content types excluir de "Editor de Contenido"
filtraba solo por prefijo `api::`, lo que dejaba sin restringir los
subjects `admin::*` y `plugin::*` (ej. `plugin::users-permissions.user`,
`admin::user`) — el Editor terminaba con permisos sobre usuarios del sitio
y del propio panel admin, muy por fuera de lo pedido. Corregido calculando
la lista de exclusión a partir de los `subjects` reales que devuelven las
acciones de Strapi, no de un prefijo adivinado. Verificado con una consulta
directa a `admin_permissions` en Postgres tras el fix: el Editor de
Contenido termina con exactamente 30 permisos (4 acciones × 6 content
types + 6 de Media Library), cero de más.

**API interna usada:** `strapi.service('admin::role' | 'admin::permission' | 'admin::content-type')`
— el mismo mecanismo con el que el propio `@strapi/admin` siembra sus roles
"Editor"/"Author" por defecto al primer arranque (leído directamente de
`node_modules/@strapi/admin@5.53.0/dist/server/.../services/role.mjs`, ya
que Strapi no documenta esto para bootstrap de terceros). `assignPermissions`
diffea contra lo ya asignado, así que es seguro llamarlo en cada arranque.
