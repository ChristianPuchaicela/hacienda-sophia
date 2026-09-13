// @spec-anchor: pagos/cancelacion-y-reembolsos
import { strapiFetch } from "./client";

export interface PlazosCancelacion {
  reembolso_completo_horas: number;
  reembolso_parcial_horas: number;
  reembolso_parcial_porcentaje: number;
  verificacion_sla_horas_habiles: number;
}

export interface PoliticaCancelacion {
  id: number;
  texto_politica?: string;
  plazos_horas?: PlazosCancelacion;
}

export async function getPoliticaCancelacion(): Promise<PoliticaCancelacion | null> {
  const { data, ok } = await strapiFetch<PoliticaCancelacion>("/api/politica-cancelacion?populate=*");
  if (!ok || !data) return null;

  return {
    id: data.id,
    texto_politica: data.texto_politica,
    plazos_horas: data.plazos_horas,
  };
}
