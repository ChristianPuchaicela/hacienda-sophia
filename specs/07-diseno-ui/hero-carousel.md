---
id: RF-017
anchor: diseno/hero-carousel
title: Carrusel Hero — Página de Inicio
status: draft
domain: diseno
depends_on: [SP-001, funcionales/timeline-scroll-reveal]
code_paths: ["frontend/components/ui/elegant-carousel.tsx"]
test_paths: []
---

## Descripción

Carrusel automático de layout dividido (texto a la izquierda, imagen a la derecha, barra de progreso, navegación por flechas) para el Hero de Inicio, en vez de una imagen estática única.

## Ajuste requerido antes de integrar

El componente base usa clases CSS propias (`carousel-wrapper`, `carousel-title`, etc.) importadas desde un `index.css` que no viene incluido. Como el proyecto usa Tailwind, **reescribir esas clases como utilidades de Tailwind** en vez de crear un CSS aparte — mantiene consistencia con `shadcn/ui` y el resto del proyecto.

## Contenido de los slides (reemplaza el contenido de demo)

| Slide | Título | Subtítulo | Descripción | Imagen |
|---|---|---|---|---|
| 1 | Hacienda Sophia | Genética que deja huella | Trabajo, genética y pasión por el Brahman. | Ejemplar campeón (ej. HS Heredera) |
| 2 | Construyendo el futuro de nuestra ganadería | Genética, sanidad y compromiso | Certificados Agrocalidad libres de TB y Brucelosis. | Hato / paisaje de la hacienda |
| 3 | Genética que habla en la pista | Palmarés 2026 | Gran Campeona ASOGAN 2026, ganadora Feria Balzar 2026. | Ejemplar en pista de exposición |
| 4 | Trabajo, genética y pasión por el Brahman | Programa de biotecnología reproductiva | Transferencia de embriones y aspiración folicular. | Laboratorio / proceso reproductivo |

## Criterios de aceptación

- El carrusel avanza automáticamente cada 6 segundos y se pausa al pasar el mouse (comportamiento ya incluido en el componente base).
- Las imágenes de demo (`cdn.21st.dev`) se reemplazan por fotografía real de Hacienda Sophia antes de producción.
