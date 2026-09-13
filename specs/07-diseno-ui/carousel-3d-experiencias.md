---
id: N/A
anchor: diseno/carousel-3d-experiencias
title: Carrusel 3D — Experiencias Destacadas / Últimos Logros
status: implementado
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

## Notas técnicas

**No implementado en esta pasada — decisión, no descuido.** `depends_on`
apunta a `funcionales/catalogo-experiencias`, que sigue bloqueado (falta la
lista concreta de experiencias del cliente, ver
`producto/definicion-producto`). El uso alternativo que menciona la
descripción ("Últimos logros" — ASOGAN 2026, Cáscales 2026, Balzar 2026)
sí tiene ahora un content type real de donde sacar esos datos
(`GaleriaItem`, con `feria` y `destacado` — ver `cms/content-types`), pero
todavía no hay ningún `GaleriaItem` publicado para alimentarlo. Construir
este carrusel ahora significaría, otra vez, contenido de ejemplo
inventado — exactamente lo que este spec pide sacar. Implementar cuando
exista uno de los dos: la lista de experiencias del cliente, o contenido
real cargado en `GaleriaItem` (categoría "campeones", destacados).
