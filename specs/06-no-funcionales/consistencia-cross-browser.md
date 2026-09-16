---
id: NFR-007
anchor: no-funcionales/consistencia-cross-browser
title: Consistencia visual entre navegadores y dispositivos
status: implementado
domain: no-funcional
depends_on: [diseno/hero-carousel, diseno/sistema-tipografico, funcionales/responsive, funcionales/institucional]
code_paths: ["frontend/src/app/globals.css", "frontend/src/app/layout.tsx", "frontend/src/components/layout/page-hero.tsx", "frontend/src/components/home/elegant-carousel.tsx", "frontend/src/components/layout/site-header.tsx", "frontend/src/components/contacto/contacto-form.tsx"]
test_paths: []
---

## Descripción

Auditoría 2026-09-16 a pedido del cliente: que el sitio se vea prácticamente
igual en Chrome, Edge, Firefox, Safari, Safari iOS y Chrome Android, sin
rediseñar nada — solo corregir diferencias de comportamiento entre
navegadores. Se revisó CSS/Tailwind, tipografía, el preflight de Tailwind,
imágenes/video, viewport/altura, formularios, y animaciones.

## Historia de usuario

*Como visitante, quiero que el sitio se vea y se comporte igual sin importar
qué navegador o dispositivo use, para no notar "bugs" que en realidad son
solo diferencias de cómo cada navegador interpreta el mismo CSS.*

## Criterios de aceptación

- Ningún hallazgo cambia el diseño visual en navegadores modernos estándar
  (Chrome/Edge/Firefox/Safari de escritorio) — los fixes son correcciones
  de comportamiento, no rediseños.
- Las secciones de pantalla completa (Hero) no se recortan ni dejan un
  salto al hacer scroll en Safari iOS / Chrome Android por el
  comportamiento de la barra de direcciones con `100vh`.
- Los campos de formulario no disparan el zoom automático de iOS Safari.
- Las animaciones respetan `prefers-reduced-motion` del sistema operativo,
  consistente en todos los navegadores que lo exponen.

## Notas técnicas

- **Preflight de Tailwind ya activo** (`@import "tailwindcss"` en
  `globals.css` trae preflight + utilities + theme) — normaliza
  box-sizing, márgenes, `button`/`input`/`select`/`textarea` (appearance,
  herencia de fuente), etc. sin configuración adicional. No se tocó.
- **Bug real encontrado**: `site-header.tsx` tenía
  `supports-backdrop-filter:bg-background/80` (sin corchetes) — no es
  sintaxis válida de la variante `@supports` de Tailwind (que exige
  `supports-[backdrop-filter]:`), así que Tailwind lo trataba como un
  nombre de clase literal y generaba una regla que se aplicaba siempre,
  sin ninguna detección de soporte real. `staff/layout.tsx` sí tenía la
  sintaxis correcta (con corchetes) — se corrigió `site-header.tsx` para
  igualar ese patrón.
- **`100vh` en Hero de pantalla completa** (`ElegantCarousel`, `PageHero`,
  ambos con `h-screen min-h-[600px]`): en Safari/Chrome móvil, `100vh` se
  mide distinto según la barra de direcciones esté visible o colapsada,
  pudiendo recortar contenido o dejar un salto al hacer scroll. Se agregó
  el utility `h-screen-safe` (`@utility` de Tailwind v4 en `globals.css`):
  `height: 100vh; height: 100dvh;` en la MISMA regla — a propósito, no
  como dos clases de Tailwind separadas (`.h-dvh` compila antes que
  `.h-screen` en el CSS generado por Tailwind, así que dos utilities
  competirían por especificidad igual y `h-screen` ganaría siempre,
  anulando el fix). Un navegador sin soporte de `dvh` ignora esa
  declaración como valor inválido y conserva el `100vh` de la línea
  anterior — fallback seguro sin JS.
- **iOS Safari hace zoom automático** en cualquier `<input>`/`<textarea>`
  con `font-size` menor a 16px al enfocarlo. El componente `Input`
  compartido (`components/ui/input.tsx`) ya lo resolvía bien
  (`text-base md:text-sm` — 16px en mobile, 14px en desktop, igual que el
  diseño original en pantallas grandes). El formulario de contacto
  (`contacto-form.tsx`) usaba `<input>`/`<textarea>` planos con `text-sm`
  fijo en todos los tamaños — se cambió a `text-base md:text-sm` en los 4
  campos, mismo patrón, sin alterar el tamaño visible en desktop.
- **`prefers-reduced-motion` no se respetaba en ninguna animación** de
  `framer-motion` (LazyMotion no lo hace automáticamente). Se agregó
  `<MotionConfig reducedMotion="user">` en `layout.tsx` envolviendo
  header/main/footer — mecanismo propio de la librería, sin tocar cada
  componente animado uno por uno; no renderiza DOM (como `LazyMotion`), no
  cambia nada visualmente para quien no tenga esa preferencia activada.
- **Margen del `.container` a saltos, reportado por el cliente** (visto
  como "en Edge hay espaciado, en Chrome no"): investigado a fondo con el
  cliente probando `innerWidth` en ambos navegadores — Edge 1984px,
  Chrome 1496px. **No era un bug de compatibilidad**: el `.container` por
  defecto de Tailwind tiene `max-width` fijo por breakpoint
  (640/768/1024/1280/1536px), así que dos ventanas de anchos "normales"
  pero distintos caen en escalones distintos y el margen visible cambia
  de golpe. A pedido del cliente ("hazle que sea responsivo para todo
  tipo de dimensiones"), se redefinió `@utility container` en
  `globals.css` a un único `max-width: 1536px` con `margin-inline: auto`
  — el margen ahora crece de forma continua con el ancho real en vez de
  saltar entre escalones, mismo límite máximo que ya tenía en pantallas
  grandes. Tailwind sigue generando también sus reglas por breakpoint
  (no hay forma de suprimirlas al redefinir un utility con `@utility`),
  pero quedan sin efecto: la regla nueva aparece después en la hoja de
  estilos compilada y gana la cascada para cualquier ancho ≥640px —
  verificado en el CSS compilado antes de confirmar el fix, y en el
  navegador a 1100/1496/1984px (sin salto en ningún punto intermedio).
- **Revisado sin encontrar problemas** (no se tocó): `aspect-ratio`
  (`aspect-square`/`aspect-video`/`aspect-[...]`, soportado desde
  Chrome 88/Firefox 89/Safari 15 — dentro del piso ya aceptado por el
  proyecto, ver `arquitectura/stack-y-hosting` sobre navegadores
  soportados), `:has()`/selectores CSS experimentales (ninguno en uso),
  `position: sticky` (solo en `staff/layout.tsx` y la columna de WhatsApp
  en `/contacto`, ambos casos simples sin conflicto de contenedor),
  `object-fit`/`object-position` en imágenes y video (consistente,
  siempre `object-cover`/`object-contain` con contenedor de tamaño fijo),
  `text-wrap: balance` (no está en uso).
- **No se tocó** (documentado como conocido, no un bug): Tailwind v4 genera
  sus utilidades de opacidad de color con `color-mix()`/`oklab()` —
  requiere navegadores relativamente modernos (Safari 16.2+, Chrome 111+,
  Firefox 113+), mismo piso que ya exige Next.js en este proyecto
  (`arquitectura/stack-y-hosting`: Chrome/Edge/Firefox 111+, Safari
  16.4+). No es algo que se pueda "arreglar" sin dejar de usar Tailwind
  v4.
- **Posible mejora futura, no aplicada**: `-webkit-font-smoothing`/
  `-moz-osx-font-smoothing` para reducir la diferencia sutil de grosor de
  fuente entre motores de renderizado (más notable en texto blanco sobre
  fondo oscuro, como los Hero) — se dejó afuera porque es una preferencia
  estética, no una inconsistencia que rompa el diseño, y el pedido fue
  explícitamente no cambiar la apariencia salvo necesidad real.
