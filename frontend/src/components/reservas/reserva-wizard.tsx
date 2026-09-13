// @spec-anchor: funcionales/motor-reservas
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { KushkiCardForm } from "@/components/pagos/kushki-card-form";
import { TransferenciaForm } from "@/components/pagos/transferencia-form";
import { crearReserva, verificarDisponibilidad, type Reserva } from "@/lib/reservas/reservas-client";
import { CreditCard, Building2, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "cn";

const CAMPO_INPUT =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export interface ReservaWizardProps {
  /** `documentId` de Strapi — ver backend/src/cms/strapi.service.ts sobre
   * por qué no es el `id` numérico. */
  experienciaId: string;
  precioUsd: number;
  capacidadMaxima: number;
  nombreExperiencia: string;
}

type EstadoDisponibilidad =
  | { paso: "sin-consultar" }
  | { paso: "consultando" }
  | { paso: "ok"; disponible: boolean; cuposRestantes: number }
  | { paso: "error"; mensaje: string };

/**
 * RF-007 — flujo de reserva de un solo formulario: fecha/hora, número de
 * personas (con verificación de disponibilidad en tiempo real), datos del
 * cliente y método de pago. Al confirmar, crea la Reserva en el Backend
 * (que calcula el monto real y valida el cupo de nuevo server-side) y
 * recién ahí muestra el formulario de pago correspondiente — no antes,
 * porque hasta ese momento no existe un `reservaId` real.
 */
export function ReservaWizard({
  experienciaId,
  precioUsd,
  capacidadMaxima,
  nombreExperiencia,
}: ReservaWizardProps) {
  const [reserva, setReserva] = useState<Reserva | null>(null);

  const [fecha, setFecha] = useState("");
  const [personas, setPersonas] = useState(1);
  const [clienteNombre, setClienteNombre] = useState("");
  const [clienteEmail, setClienteEmail] = useState("");
  const [clienteTelefono, setClienteTelefono] = useState("");
  const [metodoPago, setMetodoPago] = useState<"kushki" | "transferencia">("kushki");

  const [disponibilidad, setDisponibilidad] = useState<EstadoDisponibilidad>({ paso: "sin-consultar" });
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);

  // Fecha/hora mínima seleccionable: ahora mismo (no se puede reservar en
  // el pasado). Se calcula una sola vez (inicializador perezoso de
  // useState) en vez de en cada render — `Date.now()` es impuro.
  // `datetime-local` no incluye timezone — se interpreta como hora local
  // del navegador, igual que lo que el usuario ve en pantalla.
  const [minFecha] = useState(() =>
    new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 16),
  );

  // RF-007 — "verificación de disponibilidad en tiempo real": se dispara
  // sola al cambiar fecha/personas (con un pequeño debounce), no hace
  // falta un botón aparte para consultarla.
  const entradaValida = Boolean(fecha) && personas >= 1;

  useEffect(() => {
    // Nada que setear si la entrada no es válida todavía — el aviso no se
    // renderiza en ese caso (ver JSX más abajo), así que un `disponibilidad`
    // desactualizado no llega a mostrarse.
    if (!entradaValida) return;

    // `setDisponibilidad("consultando")` se difiere al callback del
    // setTimeout (no se llama sincrónicamente en el cuerpo del efecto) —
    // regla react-hooks/set-state-in-effect.
    const idTimeout = setTimeout(() => {
      setDisponibilidad({ paso: "consultando" });
      verificarDisponibilidad({ experienciaId, fecha: new Date(fecha).toISOString(), personas })
        .then((r) => setDisponibilidad({ paso: "ok", ...r }))
        .catch((error: unknown) =>
          setDisponibilidad({
            paso: "error",
            mensaje: error instanceof Error ? error.message : "No se pudo verificar disponibilidad.",
          }),
        );
    }, 400);
    return () => clearTimeout(idTimeout);
  }, [experienciaId, fecha, personas, entradaValida]);

  const montoUsd = precioUsd * personas;
  // Criterio de aceptación: sin método de pago no se permite avanzar —
  // `metodoPago` siempre tiene un valor acá (radio con default), así que
  // lo que faltaba (fecha/personas/cliente/disponibilidad) es lo que
  // realmente bloquea el submit.
  const puedeContinuar =
    fecha.length > 0 &&
    personas >= 1 &&
    personas <= capacidadMaxima &&
    clienteNombre.trim().length > 0 &&
    clienteEmail.includes("@") &&
    disponibilidad.paso === "ok" &&
    disponibilidad.disponible;

  async function handleContinuar(e: React.FormEvent) {
    e.preventDefault();
    if (!puedeContinuar) return;

    setEnviando(true);
    setErrorEnvio(null);
    try {
      const nuevaReserva = await crearReserva({
        experienciaId,
        fecha: new Date(fecha).toISOString(),
        personas,
        clienteNombre,
        clienteEmail,
        clienteTelefono: clienteTelefono.trim() || undefined,
        metodoPago,
      });
      setReserva(nuevaReserva);
    } catch (error) {
      setErrorEnvio(
        error instanceof Error ? error.message : "No se pudo crear la reserva. Intenta de nuevo.",
      );
    } finally {
      setEnviando(false);
    }
  }

  if (reserva) {
    const amountUsd = reserva.montoCentavos / 100;
    return (
      <div className="space-y-6">
        <ResumenReserva reserva={reserva} nombreExperiencia={nombreExperiencia} />
        {reserva.metodoPago === "KUSHKI" ? (
          <KushkiCardForm amountUsd={amountUsd} reservaId={reserva.id} />
        ) : (
          <TransferenciaForm amountUsd={amountUsd} reservaId={reserva.id} />
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleContinuar} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="fecha" className="text-sm font-medium text-foreground">
            Fecha y hora
          </label>
          <input
            id="fecha"
            type="datetime-local"
            required
            min={minFecha}
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className={CAMPO_INPUT}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="personas" className="text-sm font-medium text-foreground">
            Personas <span className="text-muted-foreground">(máx. {capacidadMaxima})</span>
          </label>
          <input
            id="personas"
            type="number"
            min={1}
            max={capacidadMaxima}
            required
            value={personas}
            onChange={(e) => setPersonas(Number(e.target.value))}
            className={CAMPO_INPUT}
          />
        </div>
      </div>

      {entradaValida && <EstadoDisponibilidadAviso estado={disponibilidad} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="clienteNombre" className="text-sm font-medium text-foreground">
            Nombre completo
          </label>
          <input
            id="clienteNombre"
            type="text"
            required
            value={clienteNombre}
            onChange={(e) => setClienteNombre(e.target.value)}
            className={CAMPO_INPUT}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="clienteEmail" className="text-sm font-medium text-foreground">
            Correo
          </label>
          <input
            id="clienteEmail"
            type="email"
            required
            value={clienteEmail}
            onChange={(e) => setClienteEmail(e.target.value)}
            className={CAMPO_INPUT}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="clienteTelefono" className="text-sm font-medium text-foreground">
          Teléfono <span className="text-muted-foreground">(opcional)</span>
        </label>
        <input
          id="clienteTelefono"
          type="tel"
          value={clienteTelefono}
          onChange={(e) => setClienteTelefono(e.target.value)}
          className={CAMPO_INPUT}
        />
      </div>

      <div className="space-y-1.5">
        <span className="text-sm font-medium text-foreground">Método de pago</span>
        <div className="flex bg-muted/40 p-1.5 rounded-2xl border border-border/50">
          <button
            type="button"
            onClick={() => setMetodoPago("kushki")}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-xl transition-all",
              metodoPago === "kushki"
                ? "bg-white dark:bg-zinc-800 shadow-sm text-foreground border border-border/50"
                : "text-muted-foreground hover:text-foreground border border-transparent",
            )}
          >
            <CreditCard className="w-4 h-4" />
            Tarjeta
          </button>
          <button
            type="button"
            onClick={() => setMetodoPago("transferencia")}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-xl transition-all",
              metodoPago === "transferencia"
                ? "bg-white dark:bg-zinc-800 shadow-sm text-foreground border border-border/50"
                : "text-muted-foreground hover:text-foreground border border-transparent",
            )}
          >
            <Building2 className="w-4 h-4" />
            Transferencia
          </button>
        </div>
      </div>

      {errorEnvio && (
        <p className="text-sm text-destructive" role="alert">
          {errorEnvio}
        </p>
      )}

      <Button type="submit" disabled={!puedeContinuar || enviando} className="w-full h-12 text-base font-semibold rounded-xl">
        {enviando ? "Creando reserva…" : `Continuar al pago — $${montoUsd.toFixed(2)}`}
      </Button>
    </form>
  );
}

function EstadoDisponibilidadAviso({ estado }: { estado: EstadoDisponibilidad }) {
  if (estado.paso === "sin-consultar") return null;

  if (estado.paso === "consultando") {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="w-4 h-4 animate-spin" />
        Verificando disponibilidad…
      </p>
    );
  }

  if (estado.paso === "error") {
    return (
      <p className="flex items-center gap-2 text-sm text-destructive" role="alert">
        <XCircle className="w-4 h-4" />
        {estado.mensaje}
      </p>
    );
  }

  return estado.disponible ? (
    <p className="flex items-center gap-2 text-sm text-emerald-600">
      <CheckCircle2 className="w-4 h-4" />
      Hay cupo disponible ({estado.cuposRestantes} restantes).
    </p>
  ) : (
    <p className="flex items-center gap-2 text-sm text-destructive" role="alert">
      <XCircle className="w-4 h-4" />
      No hay cupo suficiente para esa fecha y número de personas. Prueba con otra fecha u horario.
    </p>
  );
}

function ResumenReserva({ reserva, nombreExperiencia }: { reserva: Reserva; nombreExperiencia: string }) {
  const fecha = new Date(reserva.fecha);
  return (
    <div className="bg-muted/30 border border-border rounded-2xl p-6 text-sm space-y-2">
      <p className="font-semibold text-foreground">
        Reserva #{reserva.id} — {nombreExperiencia}
      </p>
      <p className="text-muted-foreground">
        {fecha.toLocaleString("es-EC", { dateStyle: "long", timeStyle: "short" })} ·{" "}
        {reserva.personas} {reserva.personas === 1 ? "persona" : "personas"}
      </p>
      <p className="text-muted-foreground">
        Confirmamos tu reserva por correo a <span className="font-medium text-foreground">{reserva.clienteEmail}</span> en
        cuanto se apruebe el pago.
      </p>
    </div>
  );
}
