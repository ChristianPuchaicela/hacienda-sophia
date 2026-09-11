---
id: RF-004
anchor: funcionales/catalogo-genetica
title: Catálogo de Genética
status: draft
domain: funcional
depends_on: [SP-002]
code_paths: ["frontend/app/genetica/", "frontend/app/genetica/[slug]/"]
test_paths: ["frontend/app/genetica/__tests__/"]
---

## Descripción

Catálogo de venta de ejemplares, toros, novillas, semen y embriones, con etiqueta de estado (Disponible / Reservado / Vendido). Reutiliza el catálogo ya definido en el brief de diseño original.

## Criterios de aceptación

- Un ejemplar marcado "Vendido" no permite iniciar una solicitud de cotización — solo muestra la ficha informativa.
- El estado de venta se controla desde el CMS (`Ejemplar.estado_venta`, ver `cms/content-types`) y se refleja en el catálogo público en menos de 60s tras publicar el cambio.
