// @spec-anchor: pagos/cancelacion-y-reembolsos
"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { RichText } from "@/components/ui/rich-text";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { buscarReserva, cancelarReserva, type Reserva } from "@/lib/reservas/reservas-client";
import type { PoliticaCancelacion } from "@/lib/cms/politica-cancelacion";

const CAMPO_INPUT =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

const ESTADO_LABEL: Record<string, string> = {
  INICIADA: "Iniciada",
  PENDIENTE_PAGO: "Pendiente de pago",
  PENDIENTE_VERIFICACION: "Comprobante en revisión",
  CONFIRMADA: "Confirmada",
  RECHAZADA: "Rechazada",
  CANCELADA_CLIENTE: "Cancelada",
  CANCELADA_HACIENDA: "Cancelada por Hacienda Sophia",
  REEMBOLSO_PENDIENTE: "Reembolso en proceso",
  REEMBOLSADA: "Reembolsada",
  COMPLETADA: "Completada",
  EXPIRADA: "Expirada",
  NO_SHOW: "No asistió",
};

/** Estados desde los que el cliente puede pedir la cancelación en esta
 * página — el resto ya son finales o ya están en proceso de reembolso. */
const ESTADOS_CANCELABLES = new Set([
  "INICIADA",
  "PENDIENTE_PAGO",
  "PENDIENTE_VERIFICACION",
  "CONFIRMADA",
]);

export function MiReservaClient({ politica }: { politica: PoliticaCancelacion | null }) {
  const searchParams = useSearchParams();

  const [reservaId, setReservaId] = useState(searchParams.get("reservaId") ?? "");
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [reserva, setReserva] = useState<Reserva | null>(null);
  const [buscando, setBuscando] = useState(false);
  const [errorBusqueda, setErrorBusqueda] = useState<string | null>(null);

  const [confirmando, setConfirmando] = useState(false);
  const [cancelando, setCancelando] = useState(false);
  const [errorCancelacion, setErrorCancelacion] = useState<string | null>(null);

  async function handleBuscar(e: React.FormEvent) {
    e.preventDefault();
    setBuscando(true);
    setErrorBusqueda(null);
    setReserva(null);
    try {
      const encontrada = await buscarReserva(reservaId.trim(), email.trim());
      setReserva(encontrada);
    } catch (error) {
      setErrorBusqueda(
        error instanceof Error
          ? error.message
          : "No pudimos encontrar tu reserva. Revisa el id y el correo.",
      );
    } finally {
      setBuscando(false);
    }
  }

  async function handleCancelar() {
    if (!reserva) return;
    setCancelando(true);
    setErrorCancelacion(null);
    try {
      const actualizada = await cancelarReserva(reserva.id, email.trim());
      setReserva(actualizada);
      setConfirmando(false);
    } catch (error) {
      setErrorCancelacion(
        error instanceof Error ? error.message : "No se pudo cancelar la reserva.",
      );
    } finally {
      setCancelando(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <main className="mx-auto max-w-xl px-4 py-10 sm:px-6 md:py-16">
        <div className="mb-8 space-y-1">
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-foreground">Mi reserva</h1>
          <p className="text-sm text-muted-foreground">
            Consulta el estado de tu reserva o cancélala con el id y el correo que usaste al
            reservar (los encuentras en el correo de confirmación).
          </p>
        </div>

        {!reserva && (
          <form
            onSubmit={handleBuscar}
            className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 shadow-xl border border-border space-y-4"
          >
            <div className="space-y-1.5">
              <label htmlFor="reservaId" className="text-sm font-medium text-foreground">
                Número de reserva
              </label>
              <input
                id="reservaId"
                type="text"
                required
                value={reservaId}
                onChange={(e) => setReservaId(e.target.value)}
                className={CAMPO_INPUT}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-medium text-foreground">
                Correo con el que reservaste
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={CAMPO_INPUT}
              />
            </div>

            {errorBusqueda && (
              <p className="flex items-center gap-2 text-sm text-destructive" role="alert">
                <XCircle className="w-4 h-4 shrink-0" />
                {errorBusqueda}
              </p>
            )}

            <Button type="submit" disabled={buscando} className="w-full h-11 rounded-xl">
              {buscando ? "Buscando…" : "Buscar mi reserva"}
            </Button>
          </form>
        )}

        {reserva && (
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 shadow-xl border border-border space-y-6">
            <div className="space-y-2 text-sm">
              <p className="font-semibold text-foreground text-base">Reserva #{reserva.id}</p>
              <p className="text-muted-foreground">
                {new Date(reserva.fecha).toLocaleString("es-EC", {
                  dateStyle: "long",
                  timeStyle: "short",
                })}{" "}
                · {reserva.personas} {reserva.personas === 1 ? "persona" : "personas"}
              </p>
              <p className="text-muted-foreground">
                Monto: <span className="font-medium text-foreground">${(reserva.montoCentavos / 100).toFixed(2)}</span>
                {" · "}
                Estado:{" "}
                <span className="font-medium text-foreground">
                  {ESTADO_LABEL[reserva.estado] ?? reserva.estado}
                </span>
              </p>
              {reserva.porcentajeReembolso !== null && (
                <p className="text-muted-foreground">
                  Reembolso aplicado: <span className="font-medium text-foreground">{reserva.porcentajeReembolso}%</span>
                </p>
              )}
            </div>

            {ESTADOS_CANCELABLES.has(reserva.estado) ? (
              <div className="space-y-3 border-t border-border pt-6">
                {politica?.texto_politica && (
                  <details className="text-sm text-muted-foreground">
                    <summary className="cursor-pointer font-medium text-foreground flex items-center gap-2">
                      <Info className="w-4 h-4" />
                      Ver política de cancelación
                    </summary>
                    <div className="prose prose-sm dark:prose-invert mt-2">
                      <RichText text={politica.texto_politica} />
                    </div>
                  </details>
                )}

                {!confirmando ? (
                  <Button
                    variant="destructive"
                    onClick={() => setConfirmando(true)}
                    className="w-full h-11 rounded-xl"
                  >
                    Cancelar esta reserva
                  </Button>
                ) : (
                  <div className="space-y-3 rounded-xl border border-amber-300/60 bg-amber-50 dark:bg-amber-950/30 p-4">
                    <p className="flex gap-2 text-sm text-amber-800 dark:text-amber-300">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      ¿Confirmas que quieres cancelar esta reserva? El reembolso (si corresponde)
                      se calcula según cuánta anticipación tengas a la fecha de la experiencia.
                    </p>
                    {errorCancelacion && (
                      <p className="text-sm text-destructive" role="alert">
                        {errorCancelacion}
                      </p>
                    )}
                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        onClick={() => setConfirmando(false)}
                        disabled={cancelando}
                        className="flex-1 rounded-xl"
                      >
                        Volver
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={handleCancelar}
                        disabled={cancelando}
                        className="flex-1 rounded-xl"
                      >
                        {cancelando ? "Cancelando…" : "Sí, cancelar"}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="flex items-center gap-2 text-sm text-emerald-600 border-t border-border pt-6">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Esta reserva ya no admite cancelación desde acá — su estado actual es &quot;
                {ESTADO_LABEL[reserva.estado] ?? reserva.estado}&quot;.
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
