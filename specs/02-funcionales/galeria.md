---
id: RF-005
anchor: funcionales/galeria
title: Galería fotográfica
status: draft
domain: funcional
depends_on: [SP-003]
code_paths: ["frontend/app/galeria/"]
test_paths: ["frontend/app/galeria/__tests__/"]
---

## Descripción

Galería filtrable por categoría (Campeones / Hacienda / Experiencias / Eventos), año y feria.

## Criterios de aceptación

- Las imágenes cargan de forma progresiva (lazy loading) y no bloquean el renderizado inicial de la página — impacta directamente `no-funcionales/rendimiento-seo-seguridad` (Core Web Vitals).
- Los filtros combinan entre sí (categoría + año + feria) sin recargar la página completa.
