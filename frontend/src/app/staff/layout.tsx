// @spec-anchor: arquitectura/autenticacion-backend
"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getToken, removeToken } from "@/lib/auth/auth-client";
import { LayoutDashboard, LogOut } from "lucide-react";

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setIsClient(true);
    const token = getToken();
    if (!token && pathname !== "/staff/login") {
      router.push("/staff/login");
    }
  }, [pathname, router]);

  if (!isClient) {
    return null; // Avoid hydration mismatch
  }

  const isLoginPage = pathname === "/staff/login";

  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <LayoutDashboard className="h-6 w-6 text-primary" />
            <span className="text-lg font-semibold tracking-tight">Hacienda Sophia - Panel Staff</span>
          </div>
          <button
            onClick={() => {
              removeToken();
              router.push("/staff/login");
            }}
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Cerrar Sesión
          </button>
        </div>
      </header>
      <main className="container py-8">{children}</main>
    </div>
  );
}
