---
id: N/A
anchor: diseno/carousel-3d-experiencias
title: Carrusel 3D — Experiencias Destacadas / Últimos Logros
status: draft
domain: diseno
depends_on: [funcionales/catalogo-experiencias]
code_paths: ["frontend/components/ui/carousel.tsx"]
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
