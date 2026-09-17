---
id: DIS-003
anchor: diseno/sistema-tipografico
title: Sistema Tipográfico Monumental y Editorial
status: implementado
domain: diseno
depends_on: []
code_paths: ["frontend/src/components/layout/page-hero.tsx", "frontend/src/components/home/elegant-carousel.tsx", "frontend/src/components/home/historia-preview.tsx", "frontend/src/components/institucional/vision-mision.tsx", "frontend/src/components/layout/site-header.tsx", "frontend/src/app/page.tsx", "frontend/src/app/nosotros/page.tsx", "frontend/src/app/contacto/page.tsx", "frontend/src/app/genetica/[slug]/page.tsx", "frontend/src/app/experiencias/[slug]/page.tsx"]
test_paths: []
---

## Descripción

Especificación de los tamaños y pesos tipográficos para mantener el aspecto "premium", monumental y editorial en Hacienda Sophia. Estos valores rompen deliberadamente la escala por defecto de Tailwind para lograr un impacto visual inmersivo. **Esta es una regla vinculante**: cualquier página o bloque nuevo que agregue un título, subtítulo o cuerpo de texto debe reutilizar una de las escalas de abajo — no inventar un tamaño nuevo ad-hoc.

Todo el sitio usa **una sola familia tipográfica: Playfair Display** (`next/font/google` en `layout.tsx`, variable `--font-playfair-display`), asignada tanto a `--font-sans` como a `--font-serif` en `globals.css` — antes se usaba Geist para `font-sans` (nav, cuerpo, UI) y Playfair solo para `font-serif` (títulos editoriales), pero eso producía dos estilos de letra visiblemente distintos convivendo en la misma página; el requerimiento explícito del cliente (2026-09-16) es una tipografía única y consistente en todo el sitio. Las clases `font-sans` y `font-serif` se siguen usando tal cual en el código (y las escalas de tamaño/peso de este documento no cambian) porque ambas resuelven a la misma fuente — la distinción solo importaba cuando eran dos familias distintas.

## 1. Escala de Encabezados Hero (Portadas completas, `font-sans`)

Se usa en el `ElegantCarousel` de inicio y en el `PageHero` de cada página interna (Nosotros, Genética, Galería, Experiencias, Contacto) — ambos comparten estructura: imagen de fondo a pantalla completa + overlay + logo/isotipo superior + título y subtítulo centrados.

- **Título Principal (H1):** `text-5xl sm:text-7xl md:text-8xl lg:text-[100px] font-medium tracking-tighter text-white drop-shadow-xl`.
- **Subtítulo / Eslogan:** `text-xl sm:text-3xl md:text-4xl text-white/90 font-light tracking-wide drop-shadow-md`.
- **Contraste:** overlay `bg-gradient-to-b from-black/40 via-black/10 to-black/90` sobre la imagen con `opacity-60`.

## 2. Escala Editorial (Encabezados de sección, `font-serif`)

Títulos "premium" de sección, marcados con `font-serif` (misma fuente que el resto del sitio, ver nota arriba — la clase se conserva por consistencia con el resto del código y porque documenta la intención editorial del bloque). Siempre `font-bold tracking-tight`. Dos variantes según el layout:

- **Centrado** (secciones apiladas verticalmente: historia, valores, trayectoria, ubicación, certificaciones, FAQ, testimonios): `text-4xl md:text-5xl font-serif font-bold tracking-tight` (la primera sección de una página puede subir a `text-4xl md:text-5xl lg:text-6xl`, ej. "Nuestra historia" en `/nosotros`) + un divisor decorativo centrado debajo: `<div className="h-1 w-20 bg-primary mx-auto rounded-full" />`.
- **Alineado a la izquierda** (columnas asimétricas de 2, ej. formulario de contacto, WhatsApp directo): `text-3xl md:text-4xl font-serif font-bold tracking-tight` + divisor más chico: `<div className="h-1 w-12 bg-primary rounded-full" />` (sin `mx-auto`, queda a la izquierda).
- **Título editorial grande** (ej. "El Legado Sophia" en la home): puede llegar a `text-4xl md:text-5xl lg:text-7xl font-bold tracking-tight font-serif leading-tight`.

## 3. Fichas de detalle (Ejemplar / Experiencia)

Mismo patrón en `/genetica/[slug]` y `/experiencias/[slug]`:

- **Nombre del ítem (H1):** `text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-foreground font-serif`.
- **Eyebrow / etiqueta sobre el H1** (tipo de producto, "Tour / Experiencia"): `text-xs sm:text-sm font-semibold uppercase tracking-widest text-muted-foreground`.
- **Subtítulo de línea** (raza · categoría, duración · precio): `text-lg md:text-xl text-foreground/80 leading-relaxed`.
- **Encabezado de subsección inline** (Palmarés, Genealogía, Descripción del recorrido) con regla flexible al lado: `text-3xl font-serif font-bold tracking-tight flex items-center gap-4` + `<div className="h-[1px] flex-1 bg-border mt-2" />` como separador que ocupa el espacio restante.
- **Caja de compra/reserva (buy box):** título `text-xl font-semibold tracking-tight` (sans, no serif — es UI transaccional, no editorial); descripción `text-sm md:text-base text-muted-foreground`.

## 4. Cuerpo de texto

| Uso | Clases |
|---|---|
| Párrafo editorial destacado (lead, ej. primer párrafo de historia en home) | `text-xl md:text-2xl leading-relaxed text-foreground/80 font-light` |
| Cuerpo estándar acompañando un título editorial (ej. columna de Visión/Misión) | `text-base md:text-lg leading-relaxed text-foreground/80` |
| Texto introductorio bajo un encabezado centrado (ej. intro de FAQ, Ubicación) | `text-lg text-muted-foreground max-w-2xl` (centrado: sumar `mx-auto` y `pt-4`) |
| Contenido de CMS vía `RichText` en fichas de detalle | envolver en `prose prose-zinc dark:prose-invert max-w-none text-foreground/80` |

## 5. Navegación

El nav de escritorio de `SiteHeader` usa `text-lg font-medium` (subido desde el `text-sm` original) para que combine con el resto de la escala "premium"; el enlace activo suma `font-semibold text-foreground` contra `text-muted-foreground` de los inactivos.

## 6. Excepción deliberada — grillas y tarjetas densas

`ValoresGrid`, `CertificacionesGrid` y `HitosTimeline` (`/nosotros`) **no** usan esta escala editorial — se mantienen en tipografía utilitaria compacta (`font-medium`, `font-semibold text-lg`, `text-sm`) porque muestran varios ítems repetidos a la vez y la escala monumental los haría ilegibles/desproporcionados en grilla. Esto es una decisión, no un olvido: si se rediseña alguno de estos componentes a futuro, evaluar si conviene una escala intermedia propia en vez de heredar la editorial tal cual.

## Notas técnicas

- En los `Hero`, el contraste se garantiza mediante overlays oscuros y opacidad base `60%` (ver sección 1).
- El componente `Timeline`/`TimelineItem` (`funcionales/timeline-scroll-reveal`) es un anchor aparte — no forma parte de este sistema tipográfico.
- Se ancla a estos estilos para asegurar que nuevas páginas internas o nuevos bloques de contenido mantengan esta estética; cualquier página nueva con un H1/H2 de sección debe tomar una de las escalas de arriba en vez de definir tamaños propios.
- **auditoría 2026-09-17 (escalado dinámico/responsive):** todas las escalas de arriba (Hero §1, Editorial §2, cuerpo §4, Visión/Misión) se expresaban solo como pasos por breakpoint Tailwind (`text-5xl sm:text-7xl md:text-8xl lg:text-[100px]`, etc.), sin crecimiento entre esos pasos. Se agregaron utilities `@utility` en `globals.css` que interpolan con `clamp()` entre el mismo mínimo/máximo que ya tenía cada escala: `text-hero-title`/`text-hero-subtitle` (§1), `text-section-title`/`text-section-title-lg`/`text-section-title-left`/`text-legado-title` (§2), `text-lead-fluid`/`text-body-fluid` (§4), `text-vision-heading` (Visión/Misión). Esto NO cambia los valores mínimo (mobile) ni máximo (desktop) documentados arriba — cambia únicamente cómo se llega de uno al otro (interpolación continua en vez de 2-3 saltos discretos). Las clases `sm:`/`md:`/`lg:` de las tablas de este documento siguen siendo la referencia de diseño (los valores mín/máx); en el código, esas clases fueron reemplazadas por la utility fluida correspondiente — ver `diseno/sistema-de-color-y-espaciado` para el detalle completo de qué archivo usa cuál.
