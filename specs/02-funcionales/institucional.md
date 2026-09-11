---
id: RF-001, RF-002
anchor: funcionales/institucional
title: Páginas institucionales — Nuestra Historia y Contacto
status: draft
domain: funcional
depends_on: [SP-001]
code_paths: ["frontend/app/nosotros/", "frontend/app/contacto/"]
test_paths: ["frontend/app/nosotros/__tests__/", "frontend/app/contacto/__tests__/"]
---

## Descripción

**RF-001:** página `/nosotros` con historia (constitución legal, hitos), visión, misión, valores corporativos y ubicación con mapa embebido.
**RF-002:** página `/contacto` con mapa embebido, dirección, WhatsApp directo y formulario de contacto.

## Historia de usuario

*Como visitante, quiero conocer quién es Hacienda Sophia y su trayectoria, para decidir si confío en la marca antes de reservar o comprar.*

## Criterios de aceptación

- Dado que el visitante entra a `/nosotros`, cuando la página carga, entonces se muestran historia, visión, misión y ubicación sin scroll horizontal en ningún dispositivo.
- El botón de WhatsApp abre una conversación prellenada (`https://wa.me/<numero>?text=...`) en menos de 1 clic desde cualquier página vía el header.
- Todo el contenido de esta página es editable desde el CMS (ver `cms/content-types`, content type `Institucional`).

## Notas técnicas

Contenido consumido desde Strapi (`Institucional`, Single Type) vía ISR — no hardcodear textos en el componente.
