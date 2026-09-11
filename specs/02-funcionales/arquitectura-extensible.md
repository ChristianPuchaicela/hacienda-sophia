---
id: RF-015
anchor: funcionales/arquitectura-extensible
title: Arquitectura extensible
status: aprobado
domain: funcional
depends_on: [SP-012]
code_paths: []
test_paths: []
---

## Descripción

El frontend consume contenido y datos transaccionales exclusivamente vía API (REST/GraphQL desde Strapi; REST desde el Backend API), sin lógica de negocio embebida en componentes de UI. Este spec es transversal — no tiene código propio, se verifica revisando que ningún otro spec lo viole.

## Criterios de aceptación

- Agregar un nuevo tipo de contenido (ej. "Hospedaje") no requiere cambios en el esquema de otros módulos, solo una nueva colección en Strapi y sus componentes de presentación.
