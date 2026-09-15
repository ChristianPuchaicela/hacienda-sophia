// @spec-anchor: arquitectura/autenticacion-backend
// @spec-anchor: pagos/transferencia-bancaria
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { authFetch } from "@/lib/auth/auth-client";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/ui/animated-content";
import { ArrowLeft, CheckCircle2, XCircle, FileText, ExternalLink, RefreshCw } from "lucide-react";
import { Dialog, DialogPopup, DialogTitle, DialogDescription } from "@/components/ui/dialog";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:4000";

interface ReservaDetail {
  id: string;
  estado: string;
  clienteNombre: string;
  clienteEmail: string;
  clienteTelefono: string;
  fecha: string;
  personas: number;
  montoCentavos: number;
  metodoPago?: string;
  comprobanteArchivo?: string;
  kushkiTicketNumber?: string;
  motivoCancelacion?: string;
  createdAt: string;
  updatedAt: string;
}

export default function ReservaDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();

  const [reserva, setReserva] = useState<ReservaDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState<"aprobar" | "rechazar" | null>(null);
  const [abriendoComprobante, setAbriendoComprobante] = useState(false);

  /**
   * El comprobante ya no se sirve como archivo estático público (PAG-006:
   * "acceso restringido a Gestor de Reservas y Super Admin") — un
   * `<a href>` normal no manda la cookie de sesión en todos los casos que
   * nos interesan, así que hay que pedirlo con `fetch` (con
   * `credentials: "include"`, ver `authFetch`) y abrir el blob resultante.
   */
  const handleAbrirComprobante = async (archivo: string) => {
    setAbriendoComprobante(true);
    try {
      const res = await authFetch(`${BACKEND_URL}/payments/transferencia/comprobante/${archivo}`);
      if (!res.ok) throw new Error("No se pudo abrir el comprobante. ¿Tienes permisos suficientes?");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
      // Revocar después de darle tiempo a la pestaña nueva de cargarlo.
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al abrir el comprobante");
    } finally {
      setAbriendoComprobante(false);
    }
  };

  const fetchReserva = async () => {
    try {
      const res = await authFetch(`${BACKEND_URL}/reservas/${id}`);
      if (!res.ok) throw new Error("No se pudo cargar la reserva. ¿Tienes permisos suficientes?");
      const data = await res.json();
      setReserva(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Fetch de datos al montar (patrón preexistente); `fetchReserva`
    // también se reusa fuera del efecto (ver handleVerificarComprobante)
    // para refrescar tras una acción, así que no puede inlinearse acá.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchReserva();
  }, [id]);

  const handleVerificarComprobante = async (aprobado: boolean) => {
    setActionLoading(true);
    try {
      const res = await authFetch(`${BACKEND_URL}/reservas/${id}/verificar-comprobante`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aprobado }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || "Error al verificar el comprobante");
      }
      setModalOpen(false);
      await fetchReserva();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al verificar el comprobante");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-muted-foreground">Cargando detalles...</div>;
  if (error || !reserva) return <div className="p-8 text-center text-destructive">{error || "No encontrada"}</div>;

  const esPendienteVerificacion = reserva.estado === "PENDIENTE_VERIFICACION";

  return (
    <FadeIn className="max-w-4xl mx-auto space-y-8">
      <div>
        <Link
          href="/staff"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al panel
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Reserva #{reserva.id.slice(-8).toUpperCase()}</h1>
            <p className="text-muted-foreground text-sm">
              Creada el {format(new Date(reserva.createdAt), "dd 'de' MMMM yyyy, HH:mm", { locale: es })}
            </p>
          </div>
          <EstadoBadge estado={reserva.estado} />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Cliente Info */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
            Datos del Cliente
          </h2>
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Nombre</dt>
              <dd className="font-medium text-foreground text-base">{reserva.clienteNombre}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Correo</dt>
              <dd className="font-medium text-foreground">{reserva.clienteEmail}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Teléfono</dt>
              <dd className="font-medium text-foreground">{reserva.clienteTelefono || "No proporcionado"}</dd>
            </div>
          </dl>
        </div>

        {/* Reserva Info */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            Detalles de la Reserva
          </h2>
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Fecha reservada</dt>
              <dd className="font-medium text-foreground text-base">
                {format(new Date(reserva.fecha), "EEEE dd 'de' MMMM yyyy, HH:mm", { locale: es })}
              </dd>
            </div>
            <div className="flex gap-8">
              <div>
                <dt className="text-muted-foreground">Asistentes</dt>
                <dd className="font-medium text-foreground">{reserva.personas} personas</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Total (USD)</dt>
                <dd className="font-medium text-foreground">${(reserva.montoCentavos / 100).toFixed(2)}</dd>
              </div>
            </div>
            <div>
              <dt className="text-muted-foreground">Método de Pago</dt>
              <dd className="font-medium text-foreground capitalize">{reserva.metodoPago?.toLowerCase() || "Pendiente"}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Comprobante / Pagos Section */}
      <div className="rounded-xl border bg-card overflow-hidden shadow-sm">
        <div className="bg-muted/50 px-6 py-4 border-b">
          <h2 className="font-semibold text-lg flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Verificación de Pago
          </h2>
        </div>
        <div className="p-6">
          {reserva.metodoPago === "KUSHKI" ? (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Pago automatizado con tarjeta de crédito/débito.</p>
              <p className="text-sm">
                <span className="font-medium">Ticket de transacción:</span> {reserva.kushkiTicketNumber || "No disponible"}
              </p>
            </div>
          ) : reserva.metodoPago === "TRANSFERENCIA" && reserva.comprobanteArchivo ? (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary/10 rounded-xl text-primary">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium">Comprobante subido por el cliente</p>
                  <button
                    type="button"
                    onClick={() => handleAbrirComprobante(reserva.comprobanteArchivo!)}
                    disabled={abriendoComprobante}
                    className="inline-flex items-center gap-1.5 mt-2 text-sm text-primary hover:underline disabled:opacity-50"
                  >
                    {abriendoComprobante ? "Abriendo…" : "Abrir comprobante en nueva pestaña"}
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {esPendienteVerificacion && (
                <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900/50 rounded-xl p-5">
                  <h3 className="font-medium text-orange-800 dark:text-orange-300 mb-3">Acción requerida</h3>
                  <p className="text-sm text-orange-700/80 dark:text-orange-400/80 mb-4">
                    Revisa el comprobante. Si el dinero está en la cuenta, aprueba la reserva. Si el comprobante es falso o no coincide, recházala. El cliente será notificado por correo en ambos casos.
                  </p>
                  <div className="flex gap-3">
                    <Button 
                      className="bg-emerald-600 hover:bg-emerald-700 text-white" 
                      onClick={() => { setModalAction("aprobar"); setModalOpen(true); }}
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Aprobar Comprobante
                    </Button>
                    <Button 
                      variant="destructive"
                      onClick={() => { setModalAction("rechazar"); setModalOpen(true); }}
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Rechazar
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground italic">No hay información de pago o comprobantes todavía.</p>
          )}
        </div>
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogPopup className="sm:max-w-md text-center">
          <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full mb-4 ${modalAction === "aprobar" ? "bg-emerald-100 text-emerald-600" : "bg-destructive/10 text-destructive"}`}>
            {modalAction === "aprobar" ? <CheckCircle2 className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}
          </div>
          <DialogTitle className="text-xl">
            {modalAction === "aprobar" ? "Aprobar reserva" : "Rechazar reserva"}
          </DialogTitle>
          <DialogDescription className="mt-2 text-base">
            {modalAction === "aprobar" 
              ? "¿Confirmas que has verificado el pago en la cuenta bancaria? El cliente recibirá un correo con la confirmación de su reserva."
              : "¿Estás seguro de rechazar este comprobante? El cliente será notificado de que su pago fue rechazado."}
          </DialogDescription>
          <div className="mt-6 flex flex-col gap-3">
            <Button 
              className={modalAction === "aprobar" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-destructive hover:bg-destructive/90"}
              onClick={() => handleVerificarComprobante(modalAction === "aprobar")}
              disabled={actionLoading}
            >
              {actionLoading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : null}
              {actionLoading ? "Procesando..." : "Sí, confirmar"}
            </Button>
            <Button variant="ghost" onClick={() => setModalOpen(false)} disabled={actionLoading}>
              Cancelar
            </Button>
          </div>
        </DialogPopup>
      </Dialog>
    </FadeIn>
  );
}

function EstadoBadge({ estado }: { estado: string }) {
  const colorMap: Record<string, string> = {
    INICIADA: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
    PENDIENTE_PAGO: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    PENDIENTE_VERIFICACION: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    CONFIRMADA: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    COMPLETADA: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    PAGO_RECHAZADO: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    COMPROBANTE_RECHAZADO: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    CANCELADA_CLIENTE: "bg-zinc-100 text-zinc-500",
    TIEMPO_EXPIRADO: "bg-zinc-100 text-zinc-500",
  };
  
  const className = colorMap[estado] || "bg-muted text-muted-foreground";
  
  return (
    <span className={`px-3 py-1 text-sm font-semibold rounded-full border border-border/50 ${className}`}>
      Estado: {estado.replace(/_/g, " ")}
    </span>
  );
}
