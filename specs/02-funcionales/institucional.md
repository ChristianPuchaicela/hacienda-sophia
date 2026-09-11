---
id: RF-001, RF-002
anchor: funcionales/institucional
title: Páginas institucionales — Nuestra Historia y Contacto
status: implementado
domain: funcional
depends_on: [SP-001]
code_paths: ["frontend/src/app/nosotros/", "frontend/src/app/contacto/", "frontend/src/components/institucional/", "frontend/src/components/layout/", "frontend/src/lib/cms/"]
test_paths: ["frontend/src/app/nosotros/__tests__/", "frontend/src/app/contacto/__tests__/"]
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

**Estado de la implementación (frontend):** páginas y client de CMS listos
(`frontend/src/lib/cms/institucional.ts`, `frontend/src/app/nosotros/`,
`frontend/src/app/contacto/`). El content type `Institucional` ya existe en
Strapi (`cms/src/api/institucional/`, ver `cms/content-types`, ahora
`implementado`) — el fetch sigue siendo tolerante a fallos (log + `null` si
Strapi no responde o el Editor todavía no publicó el contenido), pero ya no
es el caso normal: con el content type creado, cada sección solo muestra su
estado vacío hasta que el Editor de Contenido carga y publica el contenido
real desde `/admin`.

Verificado en vivo contra una instancia real de Strapi (con un registro de
prueba, creado y borrado): el populate superficial original
(`populate=redes_sociales`) **no** traía el componente anidado
`redes_sociales.whatsapp` — Strapi lo omite sin avisar. Corregido en
`frontend/src/lib/cms/institucional.ts` con populate profundo específico en
esa rama (`populate[redes_sociales][populate][whatsapp]=*`). Si se agregan
más componentes anidados dentro de componentes en este content type, revisar
el mismo problema.

**Pendiente (fuera de este anchor):** el formulario de contacto valida y
registra el envío en el log del servidor
(`frontend/src/app/contacto/actions.ts`), pero no hay spec que defina el
canal de entrega final (correo, CRM, endpoint del Backend API) — es una
decisión de producto pendiente antes de llevar el formulario a producción.

**Botón de WhatsApp en el header:** el número sale de
`Institucional.redes_sociales.whatsapp`; mientras ese dato no exista, el
botón simplemente no se renderiza (no se usa un número de ejemplo).
