// @spec-anchor: funcionales/motor-reservas
// @spec-anchor: arquitectura/autenticacion-backend
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authFetch } from "@/lib/auth/auth-client";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { FadeIn } from "@/components/ui/animated-content";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:4000";

interface Reserva {
  id: string;
  estado: string;
  clienteNombre: string;
  fecha: string;
  personas: number;
  montoCentavos: number;
  metodoPago?: string;
  createdAt: string;
}

export default function StaffDashboard() {
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // auditoría 2026-09-14: ya no hay token que leer sincrónicamente —
    // `staff/layout.tsx` solo renderiza esta página después de confirmar
    // la sesión vía `GET /auth/me`, así que este fetch puede ir directo.
    authFetch(`${BACKEND_URL}/reservas`)
      .then(async (res) => {
        if (!res.ok) {
          if (res.status === 401 || res.status === 403) throw new Error("Acceso denegado. Rol insuficiente o token expirado.");
          throw new Error("Error al obtener las reservas");
        }
        return res.json();
      })
      .then((data) => {
        setReservas(data);
        setError(null);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Cargando reservas...</div>;
  }

  if (error) {
    return <div className="p-8 text-center text-destructive font-medium">{error}</div>;
  }

  return (
    <FadeIn>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reservas</h1>
          <p className="text-muted-foreground">Gestiona y revisa todas las reservas del sistema.</p>
        </div>

        <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-6 py-4 font-medium">Cliente</th>
                  <th className="px-6 py-4 font-medium">Fecha Creada</th>
                  <th className="px-6 py-4 font-medium">Fecha Reserva</th>
                  <th className="px-6 py-4 font-medium">Estado</th>
                  <th className="px-6 py-4 font-medium">Total</th>
                  <th className="px-6 py-4 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {reservas.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                      No hay reservas registradas.
                    </td>
                  </tr>
                ) : (
                  reservas.map((res) => (
                    <tr key={res.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-foreground">{res.clienteNombre}</div>
                        <div className="text-xs text-muted-foreground">
                          {res.personas} persona{res.personas > 1 ? "s" : ""}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground whitespace-nowrap">
                        {format(new Date(res.createdAt), "dd MMM yyyy, HH:mm", { locale: es })}
                      </td>
                      <td className="px-6 py-4 font-medium whitespace-nowrap">
                        {format(new Date(res.fecha), "dd MMM yyyy, HH:mm", { locale: es })}
                      </td>
                      <td className="px-6 py-4">
                        <EstadoBadge estado={res.estado} />
                      </td>
                      <td className="px-6 py-4">
                        ${(res.montoCentavos / 100).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/staff/reservas/${res.id}`}
                          className="text-primary hover:underline text-sm font-medium"
                        >
                          Ver detalle
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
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
    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${className}`}>
      {estado.replace(/_/g, " ")}
    </span>
  );
}
