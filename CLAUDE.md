# Hacienda Sophia — Instrucciones para Claude Code

Este proyecto sigue **Spec Driven Development con enfoque Spec Anchored**. Antes de escribir código:

1. Lee `specs/README.md` para entender la convención de anclaje y la tabla maestra de trazabilidad.
2. Nunca implementes algo que no tenga un spec en `specs/` con un `anchor` definido. Si falta un spec, créalo primero con `specs/_templates/spec-template.md` como base.
3. Todo archivo de código que implemente un spec debe iniciar con el comentario `// @spec-anchor: <anchor>` (o `<!-- @spec-anchor: <anchor> -->` en archivos que no sean TS/TSX).
4. Al terminar de implementar un spec, actualiza su campo `status` en el frontmatter (`draft → aprobado → en-progreso → implementado → verificado`).
5. Antes de cerrar una sesión de trabajo, corre `bash specs/scripts/check-anchors.sh` y resuelve cualquier anchor huérfano o spec "fantasma" que reporte.

## Stack de este proyecto

- Frontend: Next.js + TypeScript + Tailwind (`frontend/`)
- CMS: Strapi (`cms/`)
- Backend API: NestJS + Prisma (`backend/`)
- Base de datos: PostgreSQL (esquemas separados `strapi` y `backend`)
- Pagos: Kushki + transferencia bancaria
- Hosting: Hostinger (VPS)
- Idioma del sitio: solo español

## Orden de trabajo sugerido

Ver la tabla maestra en `specs/README.md` para el detalle completo. En términos generales:

1. `01-arquitectura/` — scaffolding de los 3 servicios antes que nada.
2. `02-funcionales/institucional.md`, `galeria.md`, `redes-sociales.md` — páginas de contenido sin lógica transaccional.
3. `03-cms/` — content types en Strapi para que el equipo de marketing pueda empezar a cargar contenido en paralelo.
4. `04-pagos-y-reservas/` — dejar para el final, es lo más complejo (FSM, Kushki, transferencia).
5. `05-analytics/`, `06-no-funcionales/`, `07-diseno-ui/` — se van integrando de forma transversal a medida que existen páginas donde aplicarlos.

## Documento de referencia narrativa

Si necesitas contexto adicional o la justificación completa detrás de una decisión, está en `Hacienda-Sophia-SDD-Especificaciones.md` (documento único, para lectura humana — los specs de `specs/` son la versión operativa).
