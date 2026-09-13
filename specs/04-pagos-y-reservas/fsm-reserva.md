---
id: N/A
anchor: pagos/fsm-reserva
title: Máquina de Estados Finitos (FSM) de la Reserva
status: en-progreso
domain: pagos
depends_on: [SP-005, pagos/kushki, pagos/transferencia-bancaria, pagos/cancelacion-y-reembolsos]
code_paths: ["backend/src/reservas/reserva.fsm.ts", "backend/src/reservas/reserva.types.ts"]
test_paths: ["backend/src/reservas/reserva.fsm.spec.ts"]
---

## Descripción

Patrón de **FSM basada en transiciones explícitas**: una tabla `(estado_actual, evento) → estado_siguiente` con guardias y efectos secundarios, en un único módulo auditable — nunca lógica condicional dispersa en controladores.

## Estados

```
INICIADA · PENDIENTE_PAGO · PENDIENTE_VERIFICACION · CONFIRMADA · RECHAZADA
CANCELADA_CLIENTE · CANCELADA_HACIENDA · REEMBOLSO_PENDIENTE · REEMBOLSADA
COMPLETADA · EXPIRADA · NO_SHOW
```

`CANCELADA_CLIENTE`, `CANCELADA_HACIENDA`, `REEMBOLSADA`, `COMPLETADA`, `NO_SHOW` y `EXPIRADA` son **estados finales**.

## Tabla de transiciones

| Estado actual | Evento | Estado siguiente | Guardia | Efecto secundario |
|---|---|---|---|---|
| `INICIADA` | `SELECCIONAR_PAGO_KUSHKI` | `PENDIENTE_PAGO` | — | — |
| `INICIADA` | `SELECCIONAR_TRANSFERENCIA` | `PENDIENTE_PAGO` | — | Mostrar datos bancarios + referencia (PAG-005) |
| `PENDIENTE_PAGO` | `PAGO_APROBADO` | `CONFIRMADA` | `metodoPago == 'kushki'` | Enviar confirmación (RF-008) |
| `PENDIENTE_PAGO` | `PAGO_RECHAZADO` | `RECHAZADA` | `metodoPago == 'kushki'` | Notificar al cliente, permitir reintento |
| `PENDIENTE_PAGO` | `COMPROBANTE_SUBIDO` | `PENDIENTE_VERIFICACION` | `metodoPago == 'transferencia'` | Notificar al Gestor de Reservas |
| `PENDIENTE_PAGO` | `TIEMPO_EXPIRADO` | `EXPIRADA` | >48h sin acción (job) | Liberar cupo |
| `PENDIENTE_PAGO` | `CLIENTE_CANCELA` | `CANCELADA_CLIENTE` | — | Sin reembolso, no hay pago confirmado (POL-004) |
| `PENDIENTE_VERIFICACION` | `COMPROBANTE_VERIFICADO` | `CONFIRMADA` | acción manual del Gestor | Enviar confirmación |
| `PENDIENTE_VERIFICACION` | `COMPROBANTE_RECHAZADO` | `RECHAZADA` | acción manual del Gestor | Notificar al cliente |
| `PENDIENTE_VERIFICACION` | `TIEMPO_EXPIRADO` | `EXPIRADA` | >24h hábiles sin revisión (PAG-008) | Alertar internamente, liberar cupo |
| `PENDIENTE_VERIFICACION` | `CLIENTE_CANCELA` | `CANCELADA_CLIENTE` | — | Sin reembolso, no hay pago confirmado (POL-004) |
| `RECHAZADA` | `SELECCIONAR_PAGO_KUSHKI` / `SELECCIONAR_TRANSFERENCIA` | `PENDIENTE_PAGO` | — | Reintento sobre el mismo registro |
| `CONFIRMADA` | `CLIENTE_CANCELA` | `REEMBOLSO_PENDIENTE` | faltan ≥ el umbral de POL-002 (configurable, 24h por defecto) | Calcular % de reembolso |
| `CONFIRMADA` | `CLIENTE_CANCELA` | `CANCELADA_CLIENTE` | faltan menos que ese umbral (POL-003) | Sin reembolso |
| `CONFIRMADA` | `HACIENDA_CANCELA` | `REEMBOLSO_PENDIENTE` | — | Reembolso 100% u oferta de reprogramación (POL-005) |
| `CONFIRMADA` | `CLIENTE_NO_SHOW` | `NO_SHOW` | fecha ya pasada, sin asistencia registrada | Sin reembolso (POL-003) |
| `CONFIRMADA` | `FECHA_EXPERIENCIA_ALCANZADA` | `COMPLETADA` | asistencia confirmada por el staff | Cierre del ciclo de vida |
| `REEMBOLSO_PENDIENTE` | `REEMBOLSO_PROCESADO` | `REEMBOLSADA` | — | Ejecutar reembolso vía Kushki (POL-006) o transferencia (POL-007) |

## Referencia de implementación

```ts
// @spec-anchor: pagos/fsm-reserva
type ReservaEstado =
  | 'INICIADA' | 'PENDIENTE_PAGO' | 'PENDIENTE_VERIFICACION' | 'CONFIRMADA'
  | 'RECHAZADA' | 'CANCELADA_CLIENTE' | 'CANCELADA_HACIENDA'
  | 'REEMBOLSO_PENDIENTE' | 'REEMBOLSADA' | 'COMPLETADA' | 'EXPIRADA' | 'NO_SHOW';

type ReservaEvento =
  | 'SELECCIONAR_PAGO_KUSHKI' | 'SELECCIONAR_TRANSFERENCIA' | 'PAGO_APROBADO'
  | 'PAGO_RECHAZADO' | 'COMPROBANTE_SUBIDO' | 'COMPROBANTE_VERIFICADO'
  | 'COMPROBANTE_RECHAZADO' | 'TIEMPO_EXPIRADO' | 'CLIENTE_CANCELA'
  | 'HACIENDA_CANCELA' | 'CLIENTE_NO_SHOW' | 'FECHA_EXPERIENCIA_ALCANZADA'
  | 'REEMBOLSO_PROCESADO';

interface ReservaContext {
  metodoPago: 'kushki' | 'transferencia' | null;
  horasHastaExperiencia: number;
}

interface Transicion {
  destino: ReservaEstado;
  guard?: (ctx: ReservaContext) => boolean;
  efecto?: (ctx: ReservaContext) => void;
}

const transiciones: Record<ReservaEstado, Partial<Record<ReservaEvento, Transicion>>> = {
  INICIADA: {
    SELECCIONAR_PAGO_KUSHKI: { destino: 'PENDIENTE_PAGO' },
    SELECCIONAR_TRANSFERENCIA: { destino: 'PENDIENTE_PAGO', efecto: mostrarDatosBancarios },
  },
  PENDIENTE_PAGO: {
    PAGO_APROBADO: { destino: 'CONFIRMADA', guard: (c) => c.metodoPago === 'kushki', efecto: enviarConfirmacion },
    PAGO_RECHAZADO: { destino: 'RECHAZADA', guard: (c) => c.metodoPago === 'kushki' },
    COMPROBANTE_SUBIDO: { destino: 'PENDIENTE_VERIFICACION', guard: (c) => c.metodoPago === 'transferencia' },
    TIEMPO_EXPIRADO: { destino: 'EXPIRADA', efecto: liberarCupo },
  },
  // ... resto de la tabla según la sección "Tabla de transiciones" de este spec
};

function transicionar(estado: ReservaEstado, evento: ReservaEvento, ctx: ReservaContext): ReservaEstado {
  const t = transiciones[estado]?.[evento];
  if (!t) throw new Error(`Transición inválida: ${estado} + ${evento}`);
  if (t.guard && !t.guard(ctx)) throw new Error('Guardia no satisfecha para esta transición');
  t.efecto?.(ctx);
  return t.destino;
}
```

## Criterios de aceptación

- Toda transición no listada en la tabla lanza un error explícito (`transicionar` nunca falla en silencio).
- El archivo `reserva.fsm.ts` es el **único** lugar del código donde se decide a qué estado pasa una reserva — ningún controlador o servicio muta `estado` directamente.
- Dos llamadas concurrentes a `ReservasService.aplicarTransicion` sobre la
  misma Reserva nunca pueden pisarse silenciosamente: si la fila cambió
  entre la lectura y la escritura, la segunda escritura falla (no
  sobrescribe con un estado calculado sobre datos ya viejos), salvo que
  el estado resultante ya sea el mismo que se quería aplicar (retry
  benigno) — ver nota de implementación.

## Nota de implementación

- `transicionar` quedó implementado como módulo puro (sin NestJS ni
  persistencia), tal como lo esqueleta este spec — recibe estado+evento+
  contexto y devuelve el siguiente estado.
- Los efectos secundarios (`enviarConfirmacion`, `liberarCupo`, etc.) se
  inyectan como un objeto `EfectosReserva` opcional (por defecto, stubs
  que solo loguean) — permite testear la FSM en aislamiento y que un
  servicio real inyecte las implementaciones reales sin tocar este archivo.
- **Actualización — `funcionales/motor-reservas`:** ya implementado.
  `ReservasService` es quien invoca `transicionar`, lee/guarda el
  `estado` real de cada `Reserva` (Postgres vía Prisma) y le inyecta
  efectos reales (`ConfirmacionEmailService` para `enviarConfirmacion`/
  `notificarClienteRechazo`, notificación al Gestor de Reservas para
  `notificarGestorReservas`) — el resto de los efectos (reembolsos,
  datos bancarios) siguen en los stubs por defecto porque
  `pagos/cancelacion-y-reembolsos` y el resto de `pagos/transferencia-bancaria`
  todavía no tienen esa lógica de negocio implementada. `efecto` ahora
  también acepta `Promise<void>` (el envío de email es async);
  `transicionar` no la espera, solo loguea si rechaza.
- **Ambigüedad resuelta al implementar:** la tabla tiene dos filas para
  `CONFIRMADA + CLIENTE_CANCELA` (≥24h → `REEMBOLSO_PENDIENTE`, <24h →
  `CANCELADA_CLIENTE`) pero el tipo `Transicion` del esqueleto de
  referencia solo admite un destino por `(estado, evento)`. Se extendió
  para aceptar también un arreglo de transiciones evaluado en orden (gana
  la primera cuya guardia se cumpla, o la última sin guardia como
  fallback) — ver `reserva.fsm.ts`.
- **Gap detectado, no resuelto:** `CANCELADA_HACIENDA` está en la lista de
  estados finales pero ninguna fila de la tabla lo produce (`HACIENDA_CANCELA`
  siempre va a `REEMBOLSO_PENDIENTE`). El tipo lo conserva; falta que el
  spec defina cuándo se llega a `CANCELADA_HACIENDA` directamente (¿una
  cancelación de Hacienda sobre una reserva sin pago que reembolsar?).
- **Actualización — `pagos/cancelacion-y-reembolsos`:** dos cambios al
  implementar ese spec:
  1. Se agregaron `PENDIENTE_PAGO`/`PENDIENTE_VERIFICACION` +
     `CLIENTE_CANCELA` → `CANCELADA_CLIENTE` (ver tabla arriba) — la
     tabla original no traía ninguna fila para cancelar antes de
     `CONFIRMADA`, pero POL-004 lo exige explícitamente.
  2. El umbral de `CONFIRMADA + CLIENTE_CANCELA` (antes hardcodeado a
     `24`) ahora se lee de `ReservaContext.umbralReembolsoParcialHoras`
     (`PoliticaCancelacion.plazos_horas` en Strapi, con `24` como
     fallback) — el criterio de aceptación de cancelacion-y-reembolsos
     exige no hardcodear estos valores.
- **Gap cerrado — optimistic locking en `aplicarTransicion`:** auditoría
  posterior encontró que `ReservasService.aplicarTransicion` hacía *leer
  estado → calcular en memoria → `UPDATE` plano*, sin ninguna protección
  contra que dos llamadas concurrentes (ej. un webhook duplicado de
  `pagos/kushki` llegando casi al mismo tiempo que el cron de expiración,
  o dos acciones de staff sobre la misma reserva) leyeran el mismo estado
  de partida y una de las dos escrituras pisara a la otra sin avisar.
  Corregido: `Reserva.version` (`Int @default(0)`, migración
  `20260913151735_concurrencia_idempotencia_webhooks`) + el `update`
  final de `aplicarTransicion` pasó a ser
  `updateMany({ where: { id, version }, data: { estado, version: { increment: 1 }, ... } })`.
  Si `count === 0`, se relee: si el estado actual ya es el destino
  querido, es un retry benigno (no-op, se devuelve tal cual — mismo
  espíritu que el dedup de webhooks de `pagos/kushki`); si no, es una
  carrera real y se lanza `ConflictException` (409).
  - El cron de expiración (`expirarReservasVencidas`) atrapa
    `ConflictException` por reserva y sigue con el resto del batch (una
    carrera puntual con una acción de staff no debe abortarlo entero).
  - **Bug real encontrado y corregido al implementar:** `CancelacionService`
    (`cancelarPorCliente`/`cancelarPorHacienda`/`procesarReembolso`) y dos
    handlers de `ReservasController`/`TransferenciaController`
    (`verificar-comprobante`, subida de comprobante) atrapaban *cualquier*
    error de `aplicarTransicion` y lo re-lanzaban como `BadRequestException`
    (400) — eso habría degradado un `ConflictException` real (409, "reintenta")
    a un 400 engañoso ("tu request estaba mal"). Corregido en los 5 lugares
    para dejar pasar `ConflictException` (y `NotFoundException` donde ya
    aplicaba) sin envolverlo.
  - Verificado con tests: dos "lecturas" concurrentes de la misma reserva
    aplicando el mismo evento/destino no lanzan la segunda vez (retry
    benigno); una tercera lectura vieja que intenta pisar un cambio real
    ya aplicado por otra transición lanza `ConflictException` sin tocar
    el estado ya escrito — ver `reservas.service.spec.ts`.
