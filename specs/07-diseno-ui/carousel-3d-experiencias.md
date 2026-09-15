---
id: N/A
anchor: diseno/carousel-3d-experiencias
title: Carrusel 3D — Premios y Exposiciones
status: en-progreso
domain: diseno
depends_on: [funcionales/galeria]
code_paths:
  [
    "frontend/src/components/ui/carousel-3d.tsx",
    "frontend/src/components/home/logros-destacados.tsx",
    "frontend/src/lib/cms/galeria.ts",
    "cms/src/api/galeria-item/content-types/galeria-item/schema.json",
  ]
test_paths: []
---

## Descripción

Carrusel con efecto de perspectiva 3D al centrar cada slide, construido con Tailwind y el ícono `IconArrowNarrowRight` de `@tabler/icons-react`. Sección "Premios y Exposiciones" en el Home — logros y participaciones en ferias reales (ASOGAN, ExpoCebú Chone, Balzar, etc.), cada uno con título, descripción corta e imagen.

## Dependencia a instalar

`@tabler/icons-react`.

## Fuente de datos

`GaleriaItem` (`funcionales/galeria`, RF-005) — reutiliza el content type existente en vez de crear uno nuevo, porque ya tiene exactamente la forma que este carrusel necesita: una foto (`archivo`), la feria/año, y el booleano `destacado` que ya existía para este propósito. Se le agregaron dos campos, usados únicamente cuando `destacado=true` alimenta esta sección (el resto de la galería no los necesita): `titulo` (texto corto, ej. "Gran Campeona en ASOGAN") y `descripcion` (1-2 frases).

**Por qué no `Experiencia`:** la primera versión de este fix conectó el carrusel a `Experiencia` (funcionales/catalogo-experiencias) — un error de interpretación. `Experiencia` es el catálogo de tours/actividades reservables (motor-reservas, con pago), un concepto de negocio completamente distinto a "premios y exposiciones a las que asiste la hacienda". Se revirtió ese campo (`Experiencia.destacada`) y se corrigió hacia `GaleriaItem`, que es lo que la descripción original de este spec ya sugería ("Últimos logros — ASOGAN 2026, Cáscales 2026, Balzar 2026").

## Criterios de aceptación

- Las imágenes de demo (`cdn.21st.dev`) se reemplazan por fotografía real antes de producción.
- El componente es navegable por teclado (flechas del carrusel con `aria-label` ya incluido en el código base).
- Un `GaleriaItem` con `destacado=true` pero sin `titulo` o sin `archivo` no aparece en el carrusel (evita tarjetas rotas/vacías) — sigue viéndose igual en la galería completa de `/galeria`.

## Notas técnicas

**Historial de este fix (2026-09-15).** La primera versión en llegar a producción (`frontend/src/components/home/experiencias-destacadas.tsx`) traía un array `MOCK_EXPERIENCIAS` hardcodeado (títulos y descripciones inventados: "Ordeño Amanecer", "Asado Ganadero", etc.) — exactamente lo que el criterio de aceptación de este spec pedía evitar, y sin conexión al CMS. El frontmatter decía `implementado`, contradiciendo las propias notas del spec; se corrigió a `en-progreso`.

Un primer intento de arreglo conectó el carrusel a `Experiencia.destacada` (nuevo campo) — pero el cliente aclaró que esta sección es para premios/participación en ferias, no para el catálogo de experiencias reservables. Se revirtió ese campo y `getExperienciasDestacadas()`, y se implementó de nuevo sobre `GaleriaItem` (ver "Fuente de datos" arriba): `frontend/src/lib/cms/galeria.ts` gana `getGaleriaDestacados()` (filtra `destacado=true`, con `titulo` y `archivo`), y `frontend/src/components/home/logros-destacados.tsx` (renombrado desde `experiencias-destacadas.tsx`) es un Server Component async que la consume. Si no hay ningún `GaleriaItem` destacado válido, la sección se omite del Home (`return null`) en vez de caer a contenido inventado.

**Por qué sigue en `en-progreso` y no `implementado`:** el mecanismo ya es real y está conectado al CMS, pero a la fecha de este fix no existe ningún `GaleriaItem` marcado `destacado=true` con título y foto todavía. En cuanto el Editor de Contenido cargue esas entradas desde el panel de Strapi (`GaleriaItem` → completar `titulo`/`descripcion` → marcar `destacado`), la sección aparece en el Home sin ningún cambio de código adicional — pasar a `implementado` cuando eso ocurra.
