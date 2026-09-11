---
id: CMS-001, CMS-002, CMS-003
anchor: cms/content-types
title: Content types y flujo editorial
status: draft
domain: cms
depends_on: [SP-001, SP-002, SP-003, SP-008]
code_paths: ["cms/src/api/"]
test_paths: []
---

## Descripción — Content Types

| Content Type | Tipo | Campos principales |
|---|---|---|
| `Institucional` | Single Type | historia (richtext), vision, mision, valores (repetible), hitos (repetible: año, título, descripción), redes_sociales, ubicacion (dirección, url de mapa embebido) |
| `Experiencia` | Collection | nombre, slug, descripción, duración, precio, capacidad_máxima, imágenes, disponibilidad, estado |
| `Evento` | Collection | nombre, fecha_inicio, fecha_fin, descripción, cupo, precio, imágenes, estado |
| `Ejemplar` | Collection | nombre, raza, sexo, categoría, palmarés, genealogía, fotos, tipo_producto, estado_venta |
| `GaleriaItem` | Collection | archivo, categoría, feria, año, destacado |
| `Certificacion` | Collection | nombre, entidad emisora, fecha, imagen del sello, descripción |
| `FAQ` | Collection | pregunta, respuesta, categoría |
| `Testimonio` | Collection | nombre_cliente, texto, calificación, foto |
| `PoliticaCancelacion` | Single Type | texto_politica, plazos_horas (editable — ver `pagos/cancelacion-y-reembolsos`) |
| `Reserva` | Collection (gestionada por Backend/NestJS, vista de solo verificación en Strapi) | cliente, experiencia/evento, fecha, personas, método_pago, estado (FSM), comprobante |

> `ubicacion` de `Institucional` se agregó al implementar `funcionales/institucional`
> (RF-001/RF-002 piden mapa embebido + dirección, campo que faltaba en esta tabla).

## Flujo editorial

Todos los content types usan **Draft & Publish**: un cambio queda en borrador hasta que el Editor lo publica explícitamente.

```
Borrador → Revisión interna → Publicado → (Despublicar si es necesario)
```

## Criterios de aceptación

- **CMS-001:** un Editor de Contenido cambia precio/disponibilidad de una `Experiencia` sin asistencia técnica, y el cambio se refleja en el sitio en menos de 60 segundos (ISR).
- **CMS-002:** un Editor marca un `Ejemplar` como "Vendido" y este deja de mostrarse como disponible en el catálogo público inmediatamente tras publicar.
- **CMS-003:** el Gestor de Reservas ajusta `PoliticaCancelacion.plazos_horas` sin requerir un despliegue nuevo del Backend API — el Backend lee estos valores en tiempo de ejecución al evaluar las guardias de la FSM (ver `pagos/fsm-reserva`).
