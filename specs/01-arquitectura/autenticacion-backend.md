---
id: N/A
anchor: arquitectura/autenticacion-backend
title: Autenticación y roles del Backend API
status: implementado
domain: arquitectura
depends_on: [SP-005, SP-006, SP-007]
code_paths:
  [
    "backend/src/auth/",
    "backend/src/main.ts",
    "frontend/src/app/staff/",
    "frontend/src/lib/auth/auth-client.ts",
  ]
test_paths: ["backend/src/auth/auth.service.spec.ts", "backend/src/auth/roles.guard.spec.ts", "backend/src/auth/jwt-auth.guard.spec.ts"]
---

## Descripción

El Backend API (NestJS) no tenía ningún mecanismo de autenticación —
varios endpoints de acciones de staff (`POST /reservas/:id/verificar-comprobante`,
`POST /reservas/:id/cancelar-hacienda`, `POST /reservas/:id/procesar-reembolso`)
quedaban abiertos a cualquiera que conociera la URL. Este spec agrega un
login mínimo con JWT y dos roles — **Super Admin** y **Gestor de
Reservas** — que protegen esas acciones.

Reutiliza los mismos nombres de rol que `cms/roles-y-permisos` (Strapi)
por consistencia conceptual, pero es una **tabla de usuarios separada**
(`Usuario`, esquema `backend`). No comparte login con el admin de Strapi:

- Son paneles y audiencias distintas — un Gestor de Reservas no necesita
  ni debería tener acceso al admin de contenido de Strapi, y viceversa.
- La API de administración de Strapi (creación de sesión, verificación
  de su JWT interno) no es una API pública/estable pensada para que otro
  servicio se integre — depende de internals no documentados (ver la
  nota técnica de `cms/roles-y-permisos` sobre tener que leer el código
  fuente de `@strapi/admin` para su propio bootstrap). Construir un login
  propio, con una librería de JWT estándar (`@nestjs/jwt`), es más simple
  y no se rompe con una actualización de Strapi.

## Historia de usuario

*Como Gestor de Reservas, quiero iniciar sesión con mi correo y
contraseña para poder verificar comprobantes, cancelar reservas por
decisión de Hacienda y confirmar reembolsos, sin que cualquier visitante
del sitio pueda hacerlo.*

## Criterios de aceptación

- Un request sin `Authorization: Bearer <token>` a un endpoint de staff responde 401.
- Un token válido pero de un rol no autorizado para ese endpoint responde 403.
- Las contraseñas se guardan hasheadas (bcrypt), nunca en texto plano.
- Existe una forma de crear el primer usuario sin depender de un endpoint ya protegido.
- Las contraseñas inválidas y los correos inexistentes devuelven el mismo mensaje de error (no confirmar qué correos existen).

## Notas técnicas

- **`POST /auth/login`** (público): `{email, password}` → `{rol, email}` + cookie `hs_staff_token` (`httpOnly`, `Secure` en producción, `SameSite=Strict`, 8h). JWT firmado con `JWT_SECRET`.
- **`JwtAuthGuard`**: exige la cookie `hs_staff_token` (o, como fallback, `Authorization: Bearer <token>` para clientes no-navegador) válida, deja `request.usuario` con `{sub, email, rol}`.
- **`RolesGuard` + `@Roles(...)`**: corre después de `JwtAuthGuard`, compara `request.usuario.rol` contra los roles permitidos del endpoint.
- **Semilla del primer usuario**: `AuthService.onModuleInit()` crea un Super Admin desde `SUPER_ADMIN_EMAIL`/`SUPER_ADMIN_PASSWORD` (variables de entorno) si todavía no existe ningún usuario con ese correo — idempotente, seguro de dejar en cualquier arranque. Sin esas variables, no crea nada (mismo patrón que el resto de los "falta un dato real" de este proyecto, salvo que acá el dato lo define el equipo de desarrollo, no el cliente).
- **`JWT_SECRET` es obligatorio** — `AuthModule` lanza un error al arrancar si falta, en vez de firmar tokens con un secreto "adivinable" en silencio. `docker-compose.yml` lo toma de `${JWT_SECRET}` (un `.env` en la raíz del repo, nunca versionado) con la sintaxis `${JWT_SECRET:?mensaje}` de Docker Compose, que falla explícitamente si no está seteado.
- **Endpoints protegidos con `@Roles('GESTOR_RESERVAS', 'SUPER_ADMIN')`:**
  - `GET /reservas` (listado, panel de staff) y `GET /reservas/:id` (detalle)
  - `POST /reservas/:id/verificar-comprobante` (PAG-007)
  - `POST /reservas/:id/cancelar-hacienda` (POL-005 — antes vivía como una rama `motivo: "hacienda"` dentro de `POST /reservas/:id/cancelar`; se separó a su propio endpoint para poder protegerlo con un guard declarativo sin tener que hacerlo condicional dentro del método)
  - `POST /reservas/:id/procesar-reembolso` (POL-006/007)
  - `GET /payments/transferencia/comprobante/:archivo` (PAG-006/007 — antes ningún endpoint servía estos archivos por HTTP; el panel de staff enlazaba a un `/uploads/...` estático que nunca existió, un 404 real)
- **`POST /reservas/:id/cancelar`** (cancelación del cliente) y **`GET /reservas/:id/buscar`** siguen sin login a propósito — son la página pública "Mi reserva" (`pagos/cancelacion-y-reembolsos`), que verifica `clienteEmail` en su lugar (no hay cuentas de cliente en este proyecto).
- **Panel de staff (`frontend/src/app/staff/`):** login, listado y detalle de reserva (aprobar/rechazar comprobante), construido en paralelo por otro trabajo de frontend mientras se implementaba este spec. **Bug real encontrado y corregido:** `lib/auth/auth-client.ts` guardaba `data.access_token` (snake_case) pero el Backend devuelve `accessToken` (camelCase) — el login parecía funcionar (200 del Backend) pero guardaba `undefined` como token, así que la siguiente pantalla protegida siempre rechazaba con 401. El texto del login también decía "credenciales de Strapi", lo cual es incorrecto y confunde: son credenciales del `Usuario` del Backend, sin relación con Strapi (ver justificación arriba) — corregido.
- **Otro bug real encontrado y corregido — fecha mal formada en `staff/reservas/[id]/page.tsx`:** la línea "Creada el ..." usaba `format(fecha, "dd de MMMM yyyy, HH:mm")` sin escapar el texto literal `"de"` — en `date-fns`, `d`/`e` sueltos son tokens de formato (día / día de semana), no texto, así que renderizaba algo como "12 126 septiembre 2026" en vez de "12 de septiembre 2026". Dos líneas más abajo, la fecha de la reserva sí lo hacía bien (`"EEEE dd 'de' MMMM yyyy, HH:mm"`, con `'de'` entre comillas) — inconsistencia de copia dentro del mismo archivo. Corregido igualando el escape.
- **Verificado en vivo** (Docker + backend local): login con el Super Admin creado por la semilla y con un segundo usuario `GESTOR_RESERVAS` creado a mano, un endpoint de staff sin token → 401, con contraseña incorrecta → 401, con token y rol correcto → pasa (llega al servicio, 404 sobre un id inexistente en vez de 401/403).
- **Bug real encontrado y corregido — stack de `docker compose` desactualizado:** el usuario reportó "no me deja ingresar a /staff/login" con credenciales que decía válidas. Causa real: los contenedores `backend`/`frontend` de `docker compose` corrían imágenes construidas *antes* de que este spec existiera — el contenedor `backend` ni siquiera había arrancado nunca (`docker compose ps` lo mostraba en estado `Created`, nunca `Up`) y, al arrancarlo con la imagen vieja, no tenía `AuthModule` ni `POST /auth/login` mapeado; el contenedor `frontend` devolvía 404 en `/staff/login` porque esa ruta no existía en su build. `docker-compose.yml` tampoco pasaba `SUPER_ADMIN_EMAIL`/`SUPER_ADMIN_PASSWORD` al contenedor (solo estaban en `backend/.env`, usado por `npm run start:dev` local), así que ni con la imagen correcta se habría podido crear el primer usuario dentro de ese stack. Corregido: `docker compose build backend frontend` + `up -d --force-recreate`, y se agregó `SUPER_ADMIN_EMAIL`/`SUPER_ADMIN_PASSWORD` a `docker-compose.yml` (tomados de `${SUPER_ADMIN_EMAIL}`/`${SUPER_ADMIN_PASSWORD}` en el `.env` de la raíz, igual que `JWT_SECRET`) — verificado con login real vía navegador contra `http://localhost:3100/staff/login`.
- **Gap conocido — almacenamiento de comprobantes no compartido entre `npm run start:dev` y `docker compose`:** un comprobante subido mientras el Backend corre localmente (`backend/uploads/comprobantes/` en el disco del host) no es visible para el Backend corriendo en Docker (volumen nombrado `backend_uploads`, vacío por separado) y viceversa — son dos ubicaciones de almacenamiento distintas aunque compartan la misma base de datos Postgres. `GET /payments/transferencia/comprobante/:archivo` devuelve 404 (no 401/403, el guard pasa bien) cuando esto pasa. No es un bug de código — es una consecuencia de mezclar ambos modos de correr el Backend en la misma sesión de desarrollo; para evitarlo, usar un solo modo de forma consistente (todo `docker compose` o todo local). Ver nota equivalente en `pagos/transferencia-bancaria`.

## Actualización — auditoría de seguridad (2026-09-14)

La auditoría encontró que el token de sesión de staff se guardaba en
`localStorage` del Frontend (`frontend/src/lib/auth/auth-client.ts`) — un
XSS en cualquier página pública del mismo sitio podría robar un JWT
válido por 8h con permisos de Gestor de Reservas/Super Admin. Cambiado a
cookie `httpOnly`:

- **`POST /auth/login`** ya no devuelve `accessToken` en el body — lo
  entrega como cookie `hs_staff_token` (`Set-Cookie`, `httpOnly`,
  `SameSite=Strict`, `Secure` cuando `NODE_ENV=production`, `path=/`,
  `maxAge` igual a la expiración del JWT). El body sigue devolviendo
  `{rol, email}` (sin el token) para que el Frontend pueda mostrar quién
  inició sesión sin necesitar leer la cookie.
- **`POST /auth/logout`** (nuevo, público): limpia la cookie
  (`clearCookie`) — antes no existía ninguna forma de cerrar sesión desde
  el servidor; el Frontend solo borraba su copia en `localStorage`, que
  ya no existe.
- **`GET /auth/me`** (nuevo, protegido por `JwtAuthGuard`): devuelve
  `{email, rol}` del usuario de la cookie actual, o 401 si no hay sesión
  válida. Reemplaza el chequeo síncrono `if (!getToken())` que hacía
  `frontend/src/app/staff/layout.tsx` — imposible de replicar tal cual
  con una cookie `httpOnly` porque JS no puede leer su valor; ahora el
  layout de staff pregunta al Backend en vez de inspeccionar
  `localStorage`.
- **`JwtAuthGuard`** lee primero `request.cookies.hs_staff_token`; si no
  hay cookie, cae al header `Authorization: Bearer <token>` como antes
  (útil para probar con `curl`/Postman sin manejar cookies). El body de
  `POST /auth/login` para ese caso (`curl`) sigue sin el token — un
  cliente no-navegador debe leer el `Set-Cookie` de la respuesta y
  reenviarlo, igual que cualquier flujo de auth por cookie.
- **`main.ts`**: `app.use(cookieParser())` + `enableCors({ origin:
  FRONTEND_URL, credentials: true })` (antes sin `credentials`, no hacía
  falta sin cookies). Todo fetch del Frontend a un endpoint de staff
  ahora manda `credentials: 'include'` en vez del header `Authorization`
  armado a mano.
- **`SameSite=Strict` funciona entre `frontend`/`backend` aunque estén en
  puertos distintos** porque "site" (a efectos de `SameSite`) ignora el
  puerto y solo compara esquema + dominio registrable — `localhost:3000`
  y `localhost:4000` son el mismo site en desarrollo, igual que
  `haciendasophia.com` y `api.haciendasophia.com` lo son en producción
  (mismo dominio registrable, distinto subdominio). No se necesitó bajar
  a `Lax`/`None`.
