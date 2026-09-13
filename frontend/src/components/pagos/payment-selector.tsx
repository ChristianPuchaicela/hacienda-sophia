// @spec-anchor: funcionales/motor-reservas
"use client";

import { useState } from "react";
import { CreditCard, Building2, ShieldCheck } from "lucide-react";
import { cn } from "cn";
import { KushkiCardForm } from "./kushki-card-form";
import { TransferenciaForm } from "./transferencia-form";

export function PaymentSelector({ amountUsd, reservaId }: { amountUsd: number; reservaId: string }) {
  const [method, setMethod] = useState<"kushki" | "transferencia">("kushki");

  return (
    <div className="w-full">
      <div className="flex bg-muted/40 p-1.5 rounded-2xl mb-8 border border-border/50">
        <button 
          onClick={() => setMethod("kushki")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-semibold rounded-xl transition-all",
            method === "kushki" ? "bg-white dark:bg-zinc-800 shadow-sm text-foreground border border-border/50" : "text-muted-foreground hover:text-foreground hover:bg-muted/80 border border-transparent"
          )}
        >
          <CreditCard className="w-4 h-4" />
          Tarjeta
        </button>
        <button 
          onClick={() => setMethod("transferencia")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-semibold rounded-xl transition-all",
            method === "transferencia" ? "bg-white dark:bg-zinc-800 shadow-sm text-foreground border border-border/50" : "text-muted-foreground hover:text-foreground hover:bg-muted/80 border border-transparent"
          )}
        >
          <Building2 className="w-4 h-4" />
          Transferencia
        </button>
      </div>

      <div className="relative min-h-[400px]">
        {method === "kushki" ? (
          <div className="animate-in fade-in slide-in-from-left-4 duration-300">
            <KushkiCardForm amountUsd={amountUsd} reservaId={reservaId} />
            
            {/* Tarjetas de Prueba (Solo en desarrollo) */}
            <div className="mt-8 rounded-2xl border border-dashed border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-900/50 p-5 text-sm text-amber-900 dark:text-amber-200/80">
              <p className="font-semibold mb-3 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" /> Entorno de Pruebas
              </p>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-xs">
                <dt className="font-semibold opacity-70">Aprobada</dt>
                <dd className="font-mono bg-white/50 dark:bg-black/20 px-2 py-0.5 rounded">5451 9515 7492 5480 — CVV 123 — 05/28</dd>
                <dt className="font-semibold opacity-70">Rechazada</dt>
                <dd className="font-mono bg-white/50 dark:bg-black/20 px-2 py-0.5 rounded">4574 4412 1519 0335 — CVV 121 — 08/28</dd>
              </dl>
            </div>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <TransferenciaForm amountUsd={amountUsd} reservaId={reservaId} />
          </div>
        )}
      </div>
    </div>
  );
}
