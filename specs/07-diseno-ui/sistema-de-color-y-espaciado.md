---
id: DIS-004
anchor: diseno/sistema-de-color-y-espaciado
title: Sistema de Color, Radios, Espaciado y Componentes
status: implementado
domain: diseno
depends_on: []
code_paths: ["frontend/src/app/globals.css", "frontend/src/app/page.tsx", "frontend/src/app/nosotros/page.tsx", "frontend/src/app/contacto/page.tsx", "frontend/src/app/genetica/page.tsx", "frontend/src/app/genetica/[slug]/page.tsx", "frontend/src/app/experiencias/page.tsx", "frontend/src/app/experiencias/[slug]/page.tsx", "frontend/src/app/galeria/page.tsx", "frontend/src/app/not-found.tsx", "frontend/src/app/aviso-legal/page.tsx", "frontend/src/app/politica-privacidad/page.tsx", "frontend/src/components/home/testimonios-grid.tsx", "frontend/src/components/home/historia-preview.tsx", "frontend/src/components/home/logros-destacados.tsx", "frontend/src/components/institucional/vision-mision.tsx", "frontend/src/components/institucional/valores-grid.tsx", "frontend/src/components/layout/site-header.tsx", "frontend/src/components/ui/footer-7.tsx"]
test_paths: []
---

## Descripción

Junto con `diseno/sistema-tipografico` (tamaños de letra), este spec fija el resto del lenguaje visual "premium" de Hacienda Sophia: color de marca, escala de radios, ritmo de espaciado entre secciones y los patrones de componente que se repiten en todas las páginas. **Es una regla vinculante**: una sección, tarjeta o componente nuevo debe reutilizar uno de estos valores, no inventar un color/radio/spacing ad-hoc.

## 1. Color

### 1.1 Verde de marca (`--primary`)

El verde de marca es el mismo verde del isotipo/logotipo — **CMYK 91/48/83/64, hex `#073724`**. Definido en `globals.css` como `--primary` (`:root` y `.dark` por igual — es un color de marca fijo, no un neutro que se invierte por tema). `--primary-foreground` se mantiene casi blanco (`oklch(0.985 0 0)`) para texto/iconos sobre fondos `bg-primary`.

Usos reales ya en el sitio: divisor decorativo bajo cada encabezado editorial (`bg-primary`, ver `diseno/sistema-tipografico` §2), botones primarios (shadcn `Button` variant por defecto), punto de hito activo en `Timeline`.

**No usar** un verde distinto (ej. `bg-emerald-600`, `bg-green-700` de la paleta genérica de Tailwind) para nada que deba leerse como "de marca" — usar siempre `bg-primary`/`text-primary`/`border-primary`. Los `emerald-600` que ya existen (ej. `EstadoVentaBadge`, `DisponibilidadBadge` para el estado "Disponible") son semántica de estado (verde = disponible), no identidad — se mantienen aparte a propósito.

### 1.2 Neutros y superposición de secciones

Para alternar el ritmo visual entre secciones apiladas de una misma página, sin depender de imágenes:

| Tono de sección | Clases |
|---|---|
| Neutro (fondo de la página) | `bg-background` (blanco) — no se declara, es el default |
| Acento claro (ej. Valores, FAQ) | `bg-zinc-50 dark:bg-zinc-900/20 border-y border-border` |
| Inversión oscura (ej. Certificaciones) | `bg-zinc-950 text-white` |
| Tarjeta elevada (ej. formulario de contacto) | `bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-2xl` |

Bordes generales: `border-border` (o `border-border/50` para una versión más sutil, ej. alrededor de imágenes/mapas).

## 2. Radios (`--radius`, `globals.css`)

Todo el sitio deriva de un único token `--radius: 0.625rem` (`calc()` en `@theme inline` genera `sm/md/lg/xl/2xl/3xl/4xl`). Uso real por contexto — mantener esta asignación en componentes nuevos:

| Radio | Dónde se usa |
|---|---|
| `rounded-full` | Divisores decorativos, badges/pills de estado (`EstadoVentaBadge`, `DisponibilidadBadge`), avatares circulares (foto de testimonio) |
| `rounded-lg` | Tarjetas utilitarias simples y densas (`ValoresGrid`, `EmptyState`) |
| `rounded-xl` | Miniaturas en grilla (fotos secundarias de Ejemplar/Experiencia) |
| `rounded-2xl` | Imagen principal de ficha de detalle, caja de compra/reserva ("buy box") |
| `rounded-3xl` | Contenedores grandes de sección: mapa embebido, tarjeta del formulario de contacto, wrapper de la sección Certificaciones |

## 3. Espaciado y ritmo de página

### 3.1 Ritmo vertical entre secciones

Las páginas internas (Nosotros, Contacto — y Home) envuelven sus secciones en un contenedor con:

```
<div className="flex flex-col gap-24 md:gap-32 pb-24 md:pb-32 pt-16 md:pt-24">
```

Esto es el ritmo estándar entre bloques de contenido apilados verticalmente. Una sección de fondo alterno (zinc-50 / zinc-950, ver §1.2) usa además `py-24` interno propio, además del `gap` externo.

### 3.2 Anchos de contenedor

No hay un único `max-w-*` — se elige según cuánto contenido horizontal necesita la sección:

| Ancho | Uso |
|---|---|
| `container` (utilidad de Tailwind) | Páginas simples de listado (Galería, Experiencias) |
| `max-w-4xl` | Secciones de una sola columna angosta (FAQ) |
| `max-w-5xl` | Trayectoria/Timeline (columna única, más ancha que el texto pero no todo el contenedor) |
| `max-w-7xl` | Secciones con grillas (Historia, Valores) |
| `max-w-[1400px]` | Layouts de 2 columnas asimétricas grandes (Contacto, Testimonios) |
| `max-w-[1600px]` | Barra del header (`SiteHeader`) — más ancha que el resto porque es la barra completa, no el contenido |

### 3.3 Grillas de 2 columnas asimétricas

Patrón repetido en Contacto, fichas de detalle (Ejemplar/Experiencia) y Visión/Misión: `grid gap-12 lg:gap-20` (o `lg:gap-24` en Contacto) con columnas desiguales vía `lg:grid-cols-[1.2fr_1fr]` (ficha de detalle: imagen más ancha que la info) o `lg:grid-cols-[1fr_1fr]` (Contacto). La columna secundaria suele llevar `lg:sticky lg:top-32` para quedar fija al hacer scroll.

## 4. Patrones de componente recurrentes

- **Divisor decorativo bajo un título:** ver `diseno/sistema-tipografico` §2 — `h-1 bg-primary rounded-full`, `w-20 mx-auto` (centrado) o `w-12` (alineado a la izquierda).
- **Eyebrow (etiqueta corta sobre un H1):** `text-xs sm:text-sm font-semibold uppercase tracking-widest text-muted-foreground`.
- **Caja de compra/reserva ("buy box"):** `rounded-2xl border border-border bg-zinc-50/50 dark:bg-zinc-900/30 p-6 sm:p-8 shadow-sm` — usada en `/genetica/[slug]` y `/experiencias/[slug]` para la cotización/reserva por WhatsApp.
- **Badge de estado:** `rounded-full px-2.5 py-0.5 text-xs font-medium` con color semántico (no de marca) según el estado.
- **Comillas tipográficas en citas:** usar `&ldquo;`/`&rdquo;` (no `"` literal) — lint (`react/no-unescaped-entities`) lo exige.

## Notas técnicas

- `ValoresGrid`, `CertificacionesGrid` y `HitosTimeline` mantienen radios/espaciado utilitarios más chicos (`rounded-lg`, `p-5`/`p-6`) — es la misma excepción deliberada documentada en `diseno/sistema-tipografico` §6 (grillas densas, no editorial).
- Antes de este spec, `--primary` era un gris genérico sin relación con la marca (`oklch(0.205 0 0)` en claro / `oklch(0.922 0 0)` en oscuro) — corregido a `#073724` en ambos modos.
- **auditoría 2026-09-17 (escalado dinámico/responsive):** el ritmo vertical (§3.1) y los gaps de grilla asimétrica (§3.3) escalaban solo por breakpoint Tailwind (`sm:`/`md:`/`lg:`), lo que producía un salto brusco justo al cruzar el breakpoint y ningún crecimiento en el rango intermedio (ej. 900px, entre `md` y `lg`). Se agregaron utilities `@utility` en `globals.css` que interpolan con `clamp()` entre los mismos valores mínimo/máximo que ya definía la escala por breakpoint (no son números nuevos): `section-rhythm` (gap/pt/pb del wrapper de §3.1), `py-block-fluid`/`py-page-fluid`/`py-galeria-fluid`/`py-detail-fluid` (paddings verticales de sección), `page-gutter-x` (gutter lateral, reemplaza `px-4 sm:px-6`), `grid-gap-2col`/`grid-gap-2col-wide`/`grid-gap-vision`/`gap-detail-fluid`/`gap-cards-fluid` (gaps de grilla de §3.3), y `p-buybox-fluid` (padding de la caja de compra/reserva de §4). Aplicadas en: `page.tsx`, `nosotros/page.tsx`, `contacto/page.tsx`, `genetica/page.tsx`, `genetica/[slug]/page.tsx`, `experiencias/page.tsx`, `experiencias/[slug]/page.tsx`, `galeria/page.tsx`, `not-found.tsx`, `aviso-legal/page.tsx`, `politica-privacidad/page.tsx`, `logros-destacados.tsx`, `historia-preview.tsx`, `vision-mision.tsx`, `valores-grid.tsx`, `site-header.tsx`, `footer-7.tsx`. Fórmula estándar "fluid spacing" (pendiente lineal entre el viewport mínimo real del sitio, 375px, y el viewport donde ocurría el breakpoint original), calculada con Node, no a mano. Fuera de este sistema a propósito: iconos, bordes, radios, `min-h-[...]` (piso de seguridad, no valor que escala), y la altura no-monótona de `ValoresGrid` (`h-[600px] lg:h-[550px]`, decrece deliberadamente en desktop — no es candidata a `clamp()`, que solo puede crecer o decrecer monótonamente).
