// @spec-anchor: funcionales/pagina-404
// @spec-anchor: diseno/sistema-tipografico
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Página no encontrada",
  description: "La página que buscas no existe o fue movida.",
};

export default function NotFound() {
  return (
    <div className="w-full bg-zinc-50 dark:bg-zinc-950 min-h-[70vh] flex items-center">
      <div className="mx-auto w-full container px-4 sm:px-6 py-24 md:py-32 text-center space-y-8">
        <div className="space-y-4">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Error 404
          </p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold tracking-tight text-primary">
            Esta página no existe
          </h1>
          <div className="h-1 w-20 bg-primary mx-auto rounded-full" />
        </div>

        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          La página que intentas solicitar no está en el servidor (Error 404)
        </p>

        <div className="pt-4">
          <Link
            href="/"
            className="group inline-flex items-center gap-3 text-lg font-medium text-foreground hover:text-primary transition-colors"
          >
            Volver al inicio
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </div>
  );
}
