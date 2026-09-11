---
id: RF-016
anchor: funcionales/timeline-scroll-reveal
title: Línea de tiempo con revelado progresivo al scroll
status: draft
domain: funcional
depends_on: [SP-001]
code_paths: ["frontend/components/timeline/Timeline.tsx", "frontend/components/timeline/TimelineItem.tsx"]
test_paths: ["frontend/components/timeline/__tests__/Timeline.test.tsx"]
---

## Descripción

En `/nosotros`, los hitos de la línea de tiempo (2021 → 2026) deben aparecer progresivamente (fade-in + desplazamiento vertical corto) a medida que el usuario hace scroll, en vez de mostrarse todos de golpe.

## Historia de usuario

*Como visitante, quiero que la historia de la hacienda se revele a medida que avanzo en la página, para que la lectura se sienta guiada y no como un muro de texto estático.*

## Criterios de aceptación

- Dado un scroll continuo de arriba a abajo, cuando al menos el 30% de la tarjeta de un hito es visible en el viewport, entonces ese hito se revela (y no antes).
- La animación de cada hito se dispara **una sola vez** por carga de página — no debe repetirse si el hito sale y vuelve a entrar al viewport (evita parpadeo).

## Notas técnicas

Implementar con `Intersection Observer` nativo o con `whileInView` de **Framer Motion** (recomendado por integrarse directo con componentes React/Next.js). Dependencia: `framer-motion` (ya listada en la guía de arranque del proyecto).
