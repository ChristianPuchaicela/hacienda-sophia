"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Copy, UploadCloud, CheckCircle2, Building2 } from "lucide-react";
import { cn } from "cn";

export interface TransferenciaFormProps {
  amountUsd: number;
  reservaId: string;
  className?: string;
}

export function TransferenciaForm({ amountUsd, reservaId, className }: TransferenciaFormProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    // Simular subida de comprobante
    setTimeout(() => {
      setIsUploading(false);
      setIsSuccess(true);
    }, 2000);
  };

  if (isSuccess) {
    return (
      <div className={cn("flex flex-col items-center justify-center text-center p-8 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl", className)}>
        <CheckCircle2 className="w-16 h-16 text-emerald-600 mb-4" />
        <h3 className="text-xl font-semibold text-emerald-700 mb-2">Comprobante Enviado</h3>
        <p className="text-sm text-emerald-600/80 max-w-[280px]">
          Hemos recibido tu comprobante. Tu reserva pasará a estado verificado en las próximas horas.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-8", className)}>
      {/* Datos Bancarios */}
      <div className="bg-muted/30 border border-border rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-foreground">Datos de la Cuenta</h4>
            <p className="text-xs text-muted-foreground">Transfiere el monto exacto a esta cuenta</p>
          </div>
        </div>

        <dl className="space-y-4 text-sm">
          <div className="flex justify-between items-center pb-3 border-b border-border/50">
            <dt className="text-muted-foreground font-medium">Banco</dt>
            <dd className="font-semibold text-foreground">Banco Pichincha</dd>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-border/50">
            <dt className="text-muted-foreground font-medium">Tipo</dt>
            <dd className="font-semibold text-foreground">Cuenta Corriente</dd>
          </div>
          
          <div className="flex justify-between items-center pb-3 border-b border-border/50">
            <dt className="text-muted-foreground font-medium">Titular</dt>
            <dd className="flex items-center gap-3">
              <span className="font-semibold text-foreground text-right max-w-[140px] sm:max-w-none truncate">Hacienda Sophia S.A.</span>
              <button type="button" onClick={() => copyToClipboard("Hacienda Sophia S.A.", "titular")} className="text-primary hover:text-primary/80 transition-colors shrink-0" title="Copiar titular">
                {copiedField === "titular" ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              </button>
            </dd>
          </div>

          <div className="flex justify-between items-center pb-3 border-b border-border/50">
            <dt className="text-muted-foreground font-medium">RUC</dt>
            <dd className="flex items-center gap-3">
              <span className="font-mono text-foreground bg-white dark:bg-black/20 px-2 py-0.5 rounded">0991234567001</span>
              <button type="button" onClick={() => copyToClipboard("0991234567001", "ruc")} className="text-primary hover:text-primary/80 transition-colors shrink-0" title="Copiar RUC">
                {copiedField === "ruc" ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              </button>
            </dd>
          </div>

          <div className="flex justify-between items-center">
            <dt className="text-muted-foreground font-medium">No. Cuenta</dt>
            <dd className="flex items-center gap-3">
              <span className="font-mono text-foreground font-bold text-lg tracking-wider">2100012345</span>
              <button type="button" onClick={() => copyToClipboard("2100012345", "cuenta")} className="text-primary hover:text-primary/80 transition-colors shrink-0" title="Copiar cuenta">
                {copiedField === "cuenta" ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5" />}
              </button>
            </dd>
          </div>
        </dl>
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
      <form onSubmit={handleUpload} className="space-y-6">
        <div>
          <span className="block text-sm font-semibold text-foreground mb-3">Sube tu comprobante</span>
          <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-border/80 hover:border-primary/50 hover:bg-primary/5 rounded-2xl cursor-pointer transition-colors group">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <div className="p-3 bg-muted rounded-full group-hover:scale-110 transition-transform mb-3">
                <UploadCloud className="w-6 h-6 text-muted-foreground group-hover:text-primary" />
              </div>
              <p className="mb-1 text-sm text-foreground font-medium">
                Haz clic para subir o arrastra el archivo
              </p>
              <p className="text-xs text-muted-foreground">PDF, PNG o JPG (Máx. 5MB)</p>
            </div>
            <input type="file" className="hidden" accept=".pdf,.png,.jpg,.jpeg" required />
          </label>
        </div>

        <Button 
          type="submit" 
          disabled={isUploading}
          className="w-full h-12 text-base font-semibold shadow-md rounded-xl"
        >
          {isUploading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Enviando comprobante...
            </span>
          ) : (
            "Notificar Pago"
          )}
        </Button>
      </form>
    </div>
  );
}
