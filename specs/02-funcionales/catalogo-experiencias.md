---
id: RF-003
anchor: funcionales/catalogo-experiencias
title: Catálogo de Experiencias y Servicios
status: draft
domain: funcional
depends_on: [SP-002]
code_paths: ["frontend/app/experiencias/", "frontend/app/experiencias/[slug]/"]
test_paths: ["frontend/app/experiencias/__tests__/"]
---

## Descripción

Listado de experiencias turísticas (tours, visitas guiadas, actividades agroturísticas) con ficha de detalle: nombre, descripción, duración, precio, capacidad, imágenes, disponibilidad.

## Historia de usuario

*Como turista interesado en la ganadería, quiero ver qué experiencias ofrece la hacienda y cuánto cuestan, para decidir cuál reservar.*

## Criterios de aceptación

- Cada experiencia tiene una URL única (`/experiencias/[slug]`) indexable por buscadores.
- Si una experiencia no tiene cupos disponibles, se muestra "Sin disponibilidad" en vez de permitir la reserva (evita overbooking).

## Pendiente (bloqueante)

Lista concreta de experiencias a ofrecer — ver `producto/definicion-producto`, nota de alcance sobre SP-002. No cerrar `status: aprobado` hasta tener esta lista del cliente.
