// @spec-anchor: funcionales/institucional
import Link from "next/link";
import type { Institucional } from "@/lib/cms/types";

export function SiteFooter({ institucional }: { institucional: Institucional | null }) {
  const direccion = institucional?.ubicacion?.direccion;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-muted/20">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-medium text-foreground">Hacienda Sophia</p>
          {direccion ? <p>{direccion}</p> : null}
        </div>

        <nav aria-label="Enlaces del pie de página" className="flex flex-wrap gap-x-4 gap-y-1">
          <Link href="/nosotros" className="hover:text-foreground">
            Nosotros
          </Link>
          <Link href="/contacto" className="hover:text-foreground">
            Contacto
          </Link>
        </nav>

        <p>© {year} Hacienda Sophia. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}
