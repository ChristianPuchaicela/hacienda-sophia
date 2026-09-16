---
id: RF-019
anchor: funcionales/paginas-legales
title: Aviso Legal y Política de Privacidad
status: en-progreso
domain: funcional
depends_on: [diseno/sistema-tipografico, funcionales/redes-sociales, analytics/ga4-eventos]
code_paths: ["frontend/src/app/aviso-legal/page.tsx", "frontend/src/app/politica-privacidad/page.tsx", "frontend/src/components/layout/site-footer.tsx"]
test_paths: []
---

## Descripción

Auditoría 2026-09-16 (checklist de producción/SEO): no existían páginas de
Aviso Legal ni Política de Privacidad — `site-footer.tsx` ya tenía
`legalLinks={[]}` preparado a propósito para esto ("sin páginas legales
propias todavía... un arreglo vacío hace que Footer7 no muestre esa fila,
en vez de enlazar a '#' o inventar una página que no existe").

**Regla seguida en ambas páginas: cero datos inventados.** Todo lo que
describe la Política de Privacidad sobre qué se recopila y para qué viene
de auditar el código real (formularios, cookies, analítica, WhatsApp,
servicios externos) — no de una plantilla genérica de "política de
privacidad" copiada de internet. Donde el Aviso Legal necesita un dato de
identidad de la empresa que no existe en el proyecto (razón social exacta,
RUC, dirección fiscal, responsable legal, correo de contacto legal), la
página lo marca visualmente como pendiente en vez de inventarlo — ver
`PENDIENTE` en el código y la sección "Datos que faltan" más abajo.

## Historia de usuario

*Como visitante, quiero poder leer quién opera este sitio y qué hace con
la información que dejo (formulario, cookies), para poder decidir con
confianza si confío en la marca.*

## Criterios de aceptación

- Ambas páginas accesibles desde el footer (`legalLinks`).
- URLs permanentes: `/aviso-legal` y `/politica-privacidad`.
- Mismo sistema de diseño del resto del sitio (tipografía, colores,
  espaciados) — sin componentes nuevos.
- Responsive.
- La Política de Privacidad describe únicamente prácticas reales,
  verificadas contra el código:
  - Formulario de contacto (`funcionales/institucional`,
    `no-funcionales/proteccion-formulario-contacto`): qué campos pide, que
    hoy solo se registran en el log del servidor (no hay CRM/email
    conectado todavía — ver TODO en `contacto/actions.ts`), honeypot y
    límite de envíos.
  - Cookies/analítica (`analytics/ga4-eventos`): Google Consent Mode v2,
    denegado por defecto, banner de aceptar/rechazar, GTM sin activar
    todavía (`NEXT_PUBLIC_GTM_ID` pendiente).
  - WhatsApp (`funcionales/redes-sociales`): enlace directo a WhatsApp, sin
    recolectar el número de quien escribe desde el sitio.
  - Motor de reservas (`funcionales/motor-reservas`,
    `pagos/transferencia-bancaria`): qué datos pide una reserva real
    (nombre, correo, teléfono) y para qué (confirmación, gestión de la
    reserva).
  - Kushki (`pagos/kushki`): los datos de tarjeta se tokenizan en un
    iframe de Kushki, nunca tocan el servidor propio — todavía inactivo
    (sin credenciales reales).
- El Aviso Legal no afirma una razón social/RUC/dirección fiscal que no
  esté confirmada — muestra `PENDIENTE: [dato]` donde falte.

## Notas técnicas

- Ambas páginas son Server Components simples (`page.tsx` + `metadata`),
  sin necesidad de datos del CMS — el contenido es texto estático sobre
  prácticas del propio código, no contenido editorial de Strapi.
- `site-footer.tsx`: `legalLinks` pasa de `[]` a las dos rutas reales.
- No se creó un content type nuevo en Strapi para esto — el texto legal no
  es contenido que el equipo de marketing necesite editar seguido, y
  cambiarlo implica revisar el propio código/prácticas de todos modos.

## Datos que faltan (bloquean completar el Aviso Legal)

- Razón social exacta a usar (se encontró "Hacienda Sophia Hasop S.A.S."
  mencionada en el contenido de "Trayectoria" del CMS como quien se
  constituyó legalmente en 2021 — sin confirmar si es la que corresponde
  usar acá).
- RUC / identificación fiscal.
- Dirección fiscal (puede o no ser la misma que ya existe en
  Institucional.ubicacion, "El Coca, Orellana, Ecuador").
- Correo de contacto para asuntos legales/privacidad (se encontró
  `reservas@haciendasophia.com` usado para confirmaciones de reserva — sin
  confirmar si sirve para esto o si corresponde uno distinto).
- Responsable legal / representante, si aplica.
