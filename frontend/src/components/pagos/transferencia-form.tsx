// @spec-anchor: pagos/transferencia-bancaria
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogPopup, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Copy, UploadCloud, CheckCircle2, Building2, AlertTriangle, XCircle } from "lucide-react";
import { cn } from "cn";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:4000";
const TAMANO_MAXIMO_BYTES = 5 * 1024 * 1024;

interface DatosBancarios {
  titular: string;
  banco: string;
  tipoCuenta: string;
  numeroCuenta: string;
  cedulaRuc: string;
  emailComprobante: string;
  referencia: string;
  montoUsd: number;
}

export interface TransferenciaFormProps {
  amountUsd: number;
  reservaId: string;
  className?: string;
}

/**
 * PAG-005/006 — muestra los datos bancarios reales de la Reserva (con su
 * referencia única) y sube el comprobante al Backend API. Antes este
 * componente mostraba un banco/RUC/cuenta inventados y simulaba la subida
 * con un `setTimeout` — nunca llamaba al backend. Corregido: nunca se
 * debe mostrar un dato bancario que parezca real sin serlo.
 */
export function TransferenciaForm({ amountUsd, reservaId, className }: TransferenciaFormProps) {
  const [datos, setDatos] = useState<DatosBancarios | null>(null);
  const [cargandoDatos, setCargandoDatos] = useState(true);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [errorArchivo, setErrorArchivo] = useState<string | null>(null);
  const [estado, setEstado] = useState<"idle" | "subiendo" | "exito" | "error">("idle");
  const [errorSubida, setErrorSubida] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    let cancelado = false;
    const query = new URLSearchParams({ reservaId, montoUsd: String(amountUsd) });

    fetch(`${BACKEND_URL}/payments/transferencia/datos-bancarios?${query}`)
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.message ?? `Error ${res.status}`);
        return body as DatosBancarios;
      })
      .then((body) => {
        if (!cancelado) setDatos(body);
      })
      .catch(() => {
        if (!cancelado) setErrorSubida("No se pudieron cargar los datos bancarios.");
      })
      .finally(() => {
        if (!cancelado) setCargandoDatos(false);
      });

    return () => {
      cancelado = true;
    };
  }, [reservaId, amountUsd]);

  function copyToClipboard(text: string, field: string) {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setErrorArchivo(null);
    if (!file) {
      setArchivo(null);
      return;
    }
    const tiposPermitidos = ["image/jpeg", "image/png", "application/pdf"];
    if (!tiposPermitidos.includes(file.type)) {
      setErrorArchivo("Formato no permitido. Usa JPG, PNG o PDF.");
      setArchivo(null);
      return;
    }
    if (file.size > TAMANO_MAXIMO_BYTES) {
      setErrorArchivo("El archivo supera el máximo de 5 MB.");
      setArchivo(null);
      return;
    }
    setArchivo(file);
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!archivo) return;

    setEstado("subiendo");
    setErrorSubida(null);
    try {
      const formData = new FormData();
      formData.append("reservaId", reservaId);
      formData.append("comprobante", archivo);

      const res = await fetch(`${BACKEND_URL}/payments/transferencia/comprobante`, {
        method: "POST",
        body: formData,
      });
      const body = await res.json();
      if (!res.ok) {
        setErrorSubida(body.message ?? "No se pudo subir el comprobante.");
        setEstado("error");
        return;
      }
      setEstado("exito");
    } catch {
      setErrorSubida("Error de conexión al subir el comprobante. Intenta de nuevo.");
      setEstado("error");
    }
  }



  const datosNoConfigurados = datos?.banco === "PENDIENTE";

  return (
    <div className={cn("flex flex-col gap-8", className)}>
      {/* Datos Bancarios */}
      <div className="bg-muted/30 border border-border rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-foreground">Datos de la cuenta</h4>
            <p className="text-xs text-muted-foreground">Transfiere el monto exacto a esta cuenta</p>
          </div>
        </div>

        {cargandoDatos ? (
          <p className="text-sm text-muted-foreground">Cargando datos bancarios…</p>
        ) : !datos ? (
          <p className="text-sm text-destructive">{errorSubida ?? "No se pudieron cargar los datos bancarios."}</p>
        ) : datosNoConfigurados ? (
          <div className="flex gap-3 text-sm text-amber-700 dark:text-amber-400">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <p>
              Los datos bancarios todavía no están configurados. Contáctanos por WhatsApp para
              coordinar el pago por transferencia.
            </p>
          </div>
        ) : (
          <dl className="space-y-4 text-sm">
            <CampoCopiable etiqueta="Banco" valor={datos.banco} campo="banco" copiedField={copiedField} onCopy={copyToClipboard} />
            <CampoCopiable etiqueta="Tipo" valor={datos.tipoCuenta} campo="tipo" copiedField={copiedField} onCopy={copyToClipboard} />
            <CampoCopiable etiqueta="Titular" valor={datos.titular} campo="titular" copiedField={copiedField} onCopy={copyToClipboard} />
            <CampoCopiable etiqueta="RUC/Cédula" valor={datos.cedulaRuc} campo="ruc" copiedField={copiedField} onCopy={copyToClipboard} mono />
            <CampoCopiable etiqueta="No. Cuenta" valor={datos.numeroCuenta} campo="cuenta" copiedField={copiedField} onCopy={copyToClipboard} mono destacado />
            <CampoCopiable
              etiqueta="Referencia (inclúyela en el motivo)"
              valor={datos.referencia}
              campo="referencia"
              copiedField={copiedField}
              onCopy={copyToClipboard}
              mono
              destacado
              sinBorde
            />
          </dl>
        )}
      </div>

      {/* Monto a Transferir */}
      <div className="flex justify-between items-center p-5 bg-primary text-primary-foreground rounded-2xl shadow-lg shadow-primary/20">
        <div>
          <span className="block text-sm opacity-80 mb-0.5">Monto exacto a transferir</span>
          <span className="font-semibold">Reserva #{reservaId}</span>
        </div>
        <span className="text-3xl font-bold tracking-tight">${amountUsd.toFixed(2)}</span>
      </div>

      {/* Upload Comprobante */}
      <form onSubmit={handleUpload} className="space-y-4">
        <div>
          <span className="block text-sm font-semibold text-foreground mb-3">Sube tu comprobante</span>
          <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-border/80 hover:border-primary/50 hover:bg-primary/5 rounded-2xl cursor-pointer transition-colors group">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <div className="p-3 bg-muted rounded-full group-hover:scale-110 transition-transform mb-3">
                <UploadCloud className="w-6 h-6 text-muted-foreground group-hover:text-primary" />
              </div>
              <p className="mb-1 text-sm text-foreground font-medium">
                {archivo ? archivo.name : "Haz clic para subir o arrastra el archivo"}
              </p>
              <p className="text-xs text-muted-foreground">PDF, PNG o JPG (Máx. 5MB)</p>
            </div>
            <input
              type="file"
              className="hidden"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={handleFileChange}
              required
            />
          </label>
          {errorArchivo && <p className="mt-2 text-sm text-destructive">{errorArchivo}</p>}
        </div>

        <Dialog open={estado === "exito" || estado === "error"} onOpenChange={(open) => {
          if (!open && estado !== "exito") {
            setEstado("idle");
          }
        }}>
          <DialogPopup showClose={estado !== "exito"} className="text-center sm:max-w-md">
            {estado === "exito" && (
              <>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 mb-4">
                  <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                </div>
                <DialogTitle className="text-xl">Comprobante enviado</DialogTitle>
                <DialogDescription className="mt-2 text-base">
                  Hemos recibido tu comprobante. El equipo de reservas lo revisará y confirmará tu reserva en las próximas horas.
                </DialogDescription>
                <div className="mt-6">
                  <Button className="w-full" onClick={() => router.push("/experiencias")}>
                    Volver a Experiencias
                  </Button>
                </div>
              </>
            )}

            {estado === "error" && (
              <>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 mb-4">
                  <XCircle className="h-6 w-6 text-destructive" />
                </div>
                <DialogTitle className="text-xl">Error al enviar comprobante</DialogTitle>
                <DialogDescription className="mt-2 text-base">
                  {errorSubida}
                </DialogDescription>
                <div className="mt-6 flex flex-col gap-3">
                  <Button className="w-full" variant="outline" onClick={() => setEstado("idle")}>
                    Intentar de nuevo
                  </Button>
                  <Button className="w-full" variant="ghost" onClick={() => router.push("/experiencias")}>
                    Salir y regresar
                  </Button>
                </div>
              </>
            )}
          </DialogPopup>
        </Dialog>

        <Button
          type="submit"
          disabled={!archivo || estado === "subiendo"}
          className="w-full h-12 text-base font-semibold shadow-md rounded-xl"
        >
          {estado === "subiendo" ? "Enviando comprobante…" : "Notificar pago"}
        </Button>
      </form>
    </div>
  );
}

function CampoCopiable({
  etiqueta,
  valor,
  campo,
  copiedField,
  onCopy,
  mono,
  destacado,
  sinBorde,
}: {
  etiqueta: string;
  valor: string;
  campo: string;
  copiedField: string | null;
  onCopy: (valor: string, campo: string) => void;
  mono?: boolean;
  destacado?: boolean;
  sinBorde?: boolean;
}) {
  return (
    <div className={cn("flex justify-between items-center", !sinBorde && "pb-3 border-b border-border/50")}>
      <dt className="text-muted-foreground font-medium">{etiqueta}</dt>
      <dd className="flex items-center gap-3">
        <span
          className={cn(
            "text-foreground text-right max-w-[160px] sm:max-w-none truncate",
            mono && "font-mono",
            destacado ? "font-bold text-base tracking-wide" : "font-semibold",
          )}
        >
          {valor}
        </span>
        <button
          type="button"
          onClick={() => onCopy(valor, campo)}
          className="text-primary hover:text-primary/80 transition-colors shrink-0"
          title={`Copiar ${etiqueta.toLowerCase()}`}
        >
          {copiedField === campo ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
        </button>
      </dd>
    </div>
  );
}
