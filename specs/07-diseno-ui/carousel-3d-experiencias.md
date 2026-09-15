---
id: N/A
anchor: diseno/carousel-3d-experiencias
title: Carrusel 3D — Experiencias Destacadas / Últimos Logros
status: en-progreso
domain: diseno
depends_on: [funcionales/catalogo-experiencias]
code_paths:
  [
    "frontend/src/components/ui/carousel-3d.tsx",
    "frontend/src/components/home/experiencias-destacadas.tsx",
    "frontend/src/lib/cms/experiencia.ts",
    "cms/src/api/experiencia/content-types/experiencia/schema.json",
  ]
test_paths: []
---

## Descripción

Carrusel con efecto de perspectiva 3D al centrar cada slide, construido con Tailwind y el ícono `IconArrowNarrowRight` de `@tabler/icons-react`. Uso recomendado: sección "Experiencias Destacadas" en Home, o versión más visual de "Últimos logros" (ASOGAN 2026, Cáscales 2026, Balzar 2026) en vez de la grilla plana del prototipo de baja fidelidad.

## Dependencia a instalar

`@tabler/icons-react`.

## Adaptación de contenido

Reemplazar `slideData` de ejemplo por experiencias/logros reales, y el botón genérico "Explore Component" por acciones reales del sitio ("Reservar esta experiencia", "Ver ficha del ejemplar").

## Criterios de aceptación

- Las imágenes de demo (`cdn.21st.dev`) se reemplazan por fotografía real antes de producción.
- El componente es navegable por teclado (flechas del carrusel con `aria-label` ya incluido en el código base).

## Notas técnicas

**Actualización 2026-09-15 — hallazgo de auditoría y fix.** La pasada
original de este componente (ver historial de
`frontend/src/components/home/experiencias-destacadas.tsx`) sí llegó a
producción con un array `MOCK_EXPERIENCIAS` hardcodeado (títulos y
descripciones inventados: "Ordeño Amanecer", "Asado Ganadero", etc.) —
exactamente lo que el criterio de aceptación de este spec pedía evitar
("las imágenes de demo se reemplazan por fotografía real antes de
producción"), y sin ninguna conexión al CMS. El frontmatter decía
`implementado`, contradiciendo esta misma sección de notas; quedó
corregido a `en-progreso`.

**Fix aplicado:** se agregó el campo `destacada` (booleano) a
`Experiencia` en Strapi — independiente de `disponible`/`estado`, que
rigen el catálogo completo de `/experiencias` — y el componente del Home
ahora es un Server Component async que llama a
`getExperienciasDestacadas()` (filtra `destacada=true` y, de las que
tienen ese flag, solo las que además tienen al menos una foto — el
carrusel es una pieza visual, una entrada sin imagen no calza ahí). Si no
hay ninguna `Experiencia` marcada como destacada con foto, la sección
completa se omite del Home (`return null`) en vez de caer de vuelta a
contenido inventado.

**Por qué sigue en `en-progreso` y no `implementado`:** el mecanismo ya
es real y está conectado al CMS, pero a la fecha de este fix no existe
ninguna `Experiencia` real marcada `destacada=true` con foto — sigue
dependiendo de `funcionales/catalogo-experiencias` (la lista concreta de
experiencias del cliente, con precios/fotos reales). En cuanto el Editor
de Contenido cargue esas entradas y marque `destacada` desde el panel de
Strapi, la sección aparece en el Home sin ningún cambio de código
adicional — pasar a `implementado` cuando eso ocurra.
