---
id: DIS-003
anchor: diseno/sistema-tipografico
title: Sistema Tipográfico Monumental
status: implementado
domain: diseno
depends_on: []
code_paths: ["frontend/src/components/layout/page-hero.tsx", "frontend/src/components/home/elegant-carousel.tsx", "frontend/src/components/institucional/vision-mision.tsx"]
test_paths: []
---

## Descripción

Especificación de los tamaños y pesos tipográficos para mantener el aspecto "premium", monumental y editorial en Hacienda Sophia. Estos valores rompen deliberadamente la escala por defecto de Tailwind para lograr un impacto visual inmersivo.

## Escala de Encabezados Hero (Portadas completas)

Se utiliza en el `ElegantCarousel` de inicio y en el `PageHero` de cada página interna.

- **Título Principal (H1):** `text-5xl sm:text-7xl md:text-8xl lg:text-[100px] font-medium tracking-tighter drop-shadow-xl`.
- **Subtítulo / Eslogan:** `text-xl sm:text-3xl md:text-4xl font-light tracking-wide drop-shadow-md`.

## Escala Editorial (Diseños asimétricos y póster)

Se utiliza en componentes que requieren un estilo de revista o póster, como la sección de **Misión y Visión**.

- **Títulos Decorativos (Ej: "Misión"):** `text-4xl md:text-5xl font-bold tracking-tight font-serif`.
- **Cuerpo de texto acompañante:** `text-base md:text-lg leading-relaxed text-foreground/80`.

## Notas técnicas

- En los `Hero`, el contraste se garantiza mediante overlays oscuros (`bg-gradient-to-b from-black/40 via-black/10 to-black/90` y opacidad base `60%`).
- Se ancla a estos estilos para asegurar que nuevas páginas internas o nuevos bloques de contenido mantengan esta estética.
