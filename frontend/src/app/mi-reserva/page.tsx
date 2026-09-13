// @spec-anchor: pagos/cancelacion-y-reembolsos
import { Suspense } from "react";
import type { Metadata } from "next";
import { getPoliticaCancelacion } from "@/lib/cms/politica-cancelacion";
import { MiReservaClient } from "@/components/reservas/mi-reserva-client";

export const metadata: Metadata = {
  title: "Mi reserva — Hacienda Sophia",
};

/**
 * POL-001..005 — página pública para que el cliente consulte y cancele
 * su propia reserva (pide su reembolso, si corresponde). Antes de este
 * spec no existía ninguna forma de llegar a esto desde el sitio — los
 * endpoints (`/reservas/:id/cancelar`, etc.) solo eran alcanzables por
 * API directa. El enlace real llega por el correo de confirmación (ver
 * `ConfirmacionEmailService.enviarConfirmacion`), que ya trae `reservaId`
 * y `email` precargados en la URL.
 *
 * El texto de la política se trae acá (Server Component, con acceso
 * directo a Strapi) y se pasa como prop — el porcentaje *real* de
 * reembolso solo lo calcula el Backend al cancelar; esto es solo
 * contexto informativo para que el cliente sepa qué esperar antes de
 * confirmar.
 */
export default async function MiReservaPage() {
  const politica = await getPoliticaCancelacion();

  return (
    // useSearchParams (para precargar reservaId/email desde el link del
    // correo) exige un límite de Suspense en el App Router.
    <Suspense fallback={null}>
      <MiReservaClient politica={politica} />
    </Suspense>
  );
}
