---
id: RF-016
anchor: funcionales/timeline-scroll-reveal
title: Línea de tiempo con revelado progresivo al scroll
status: implementado
domain: funcional
depends_on: [SP-001]
code_paths: ["frontend/src/components/timeline/timeline.tsx", "frontend/src/components/timeline/timeline-item.tsx"]
test_paths: ["frontend/src/components/timeline/__tests__/timeline.test.tsx"]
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

**Estado de la implementación:** `framer-motion` no estaba instalado todavía
pese a que la nota técnica lo daba por hecho — se instaló acá. `Timeline`/
`TimelineItem` (`frontend/src/components/timeline/`) son genéricos y
reutilizables: `TimelineItem` usa `motion.li` con `whileInView` +
`viewport={{ once: true, amount: 0.3 }}` (revela al 30% visible, una sola
vez, exactamente los dos criterios de aceptación). `HitosTimeline`
(`funcionales/institucional`) se refactorizó para renderizar sobre estos
componentes en vez de un `<ol>`/`<li>` plano — mismo HTML/estilos, ahora con
el revelado progresivo.

**Sin verificar con contenido real todavía:** como no hay hitos publicados
en Strapi en este momento, `/nosotros` muestra el estado vacío de
`HitosTimeline` — no se pudo ver la animación funcionando en el navegador
con datos reales (la lógica de Framer Motion es la documentada oficialmente
y no requiere datos para funcionar, pero queda pendiente esa verificación
visual final cuando se carguen hitos reales).
