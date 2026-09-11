---
id: RF-014
anchor: funcionales/responsive
title: Diseño responsive
status: implementado
domain: funcional
depends_on: [SP-011]
code_paths: ["frontend/src/app/globals.css"]
test_paths: []
---

## Descripción

Breakpoints Tailwind: `sm` (640px), `md` (768px), `lg` (1024px), `xl` (1280px).

## Criterios de aceptación

- Ninguna página requiere scroll horizontal en un viewport de 360px de ancho (móvil de gama baja).

## Notas técnicas

**No existe `frontend/tailwind.config.ts`** — el proyecto usa Tailwind v4
(config CSS-first vía `@theme` en `globals.css`, no un archivo `.ts`
separado; ver commits iniciales del proyecto). Los breakpoints `sm`/`md`/
`lg`/`xl` de este spec son los valores por defecto de Tailwind v4
(640/768/1024/1280px) — no hubo que declararlos, ya coinciden.

**Verificado, no solo declarado:** cada página construida hasta ahora
(`/`, `/nosotros`, `/genetica`, `/genetica/[slug]`, `/galeria`, `/contacto`)
se probó en el navegador a 360px de ancho — sin scroll horizontal en
ninguna. Queda pendiente repetir esta verificación en cada página nueva
que se agregue (catálogo de experiencias, eventos, reservas, etc.).
