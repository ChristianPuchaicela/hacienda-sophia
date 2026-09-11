---
id: N/A
anchor: cms/roles-y-permisos
title: Roles y permisos en Strapi
status: draft
domain: cms
depends_on: [SP-008]
code_paths: ["cms/config/"]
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
