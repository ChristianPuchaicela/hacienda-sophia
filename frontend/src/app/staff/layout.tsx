// @spec-anchor: arquitectura/autenticacion-backend
"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { logout, obtenerSesion, type SesionStaff } from "@/lib/auth/auth-client";
import { LayoutDashboard, LogOut } from "lucide-react";

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  const [checking, setChecking] = useState(true);
  const [sesion, setSesion] = useState<SesionStaff | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const isLoginPage = pathname === "/staff/login";

  // auditoría 2026-09-14: antes esto leía `localStorage` de forma
  // síncrona — imposible con la cookie httpOnly actual (JS no puede leer
  // su valor), así que ahora se le pregunta al Backend (`GET /auth/me`).
  useEffect(() => {
    let cancelado = false;
    obtenerSesion().then((s) => {
      if (cancelado) return;
      setSesion(s);
      setChecking(false);
      if (!s && !isLoginPage) {
        router.push("/staff/login");
      }
    });
    return () => {
      cancelado = true;
    };
  }, [isLoginPage, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (checking || !sesion) {
    // Mientras se confirma la sesión (o si no hay ninguna, justo antes
    // del redirect de arriba) no se renderiza contenido protegido.
    return null;
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <LayoutDashboard className="h-6 w-6 text-primary" />
            <span className="text-lg font-semibold tracking-tight">Hacienda Sophia - Panel Staff</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:inline">
              {sesion.email} · {sesion.rol.replace(/_/g, " ").toLowerCase()}
            </span>
            <button
              onClick={async () => {
                await logout();
                router.push("/staff/login");
              }}
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>
      <main className="container py-8">{children}</main>
    </div>
  );
}
