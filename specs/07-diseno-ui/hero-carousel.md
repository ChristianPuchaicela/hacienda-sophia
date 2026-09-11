---
id: RF-017
anchor: diseno/hero-carousel
title: Carrusel Hero — Página de Inicio
status: implementado
domain: diseno
depends_on: [SP-001, funcionales/timeline-scroll-reveal]
code_paths: ["frontend/src/components/home/elegant-carousel.tsx"]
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

## Notas técnicas

**Estado de la implementación:** no existía un componente base para
"ajustar" (ningún `index.css`/`elegant-carousel.tsx` de origen en este
repo) — se construyó desde cero con Tailwind, `framer-motion` (crossfade
entre slides, ya instalado al implementar `funcionales/timeline-scroll-reveal`)
y los iconos de flecha de `lucide-react` (ya en el proyecto — no hizo falta
sumar una librería de iconos aparte). Auto-avance cada 6s + pausa al hacer
hover verificados en el navegador; navegación por flechas también
verificada (con clics reales, no solo revisión de código).

**Contenido de texto:** los 4 slides usan el texto exacto de la tabla de
arriba — no es contenido inventado.

**Fotos — placeholder deliberado, no cumplido todavía:** no hay fotografía
real de Hacienda Sophia disponible en este repo para reemplazar las
imágenes de demo (el criterio de aceptación ya anticipa esto: "se
reemplazan... antes de producción"). En vez de usar una imagen de stock o
dejar las de `cdn.21st.dev` que este spec pide sacar, cada slide muestra un
texto indicando qué foto va ahí (ej. "Foto pendiente: Ejemplar campeón (ej.
HS Heredera)"). Cuando existan las fotos reales: agregarlas a
`frontend/public/hero/` y reemplazar el bloque de placeholder en
`elegant-carousel.tsx` por `<Image src="/hero/slide-N.jpg" .../>` — el
`SLIDES` array y el resto del componente no necesitan cambios.
