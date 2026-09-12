// @spec-anchor: pagos/fsm-reserva
import { describe, expect, it, vi } from "vitest";
import { transicionar } from "./reserva.fsm.js";
import type { EfectosReserva, ReservaContext } from "./reserva.types.js";

function ctx(overrides: Partial<ReservaContext> = {}): ReservaContext {
  return { metodoPago: null, horasHastaExperiencia: 100, ...overrides };
}

function efectosEspia(): EfectosReserva {
  return {
    mostrarDatosBancarios: vi.fn(),
    enviarConfirmacion: vi.fn(),
    liberarCupo: vi.fn(),
    notificarGestorReservas: vi.fn(),
    notificarClienteRechazo: vi.fn(),
    alertarVerificacionExpirada: vi.fn(),
    calcularReembolsoParcial: vi.fn(),
    reembolsoTotalOReprogramacion: vi.fn(),
    cerrarCicloDeVida: vi.fn(),
    ejecutarReembolso: vi.fn(),
  };
}

describe("reserva.fsm — transiciones válidas de la tabla del spec", () => {
  it("INICIADA + SELECCIONAR_PAGO_KUSHKI -> PENDIENTE_PAGO", () => {
    expect(transicionar("INICIADA", "SELECCIONAR_PAGO_KUSHKI", ctx())).toBe("PENDIENTE_PAGO");
  });

  it("INICIADA + SELECCIONAR_TRANSFERENCIA -> PENDIENTE_PAGO (muestra datos bancarios)", () => {
    const efectos = efectosEspia();
    expect(transicionar("INICIADA", "SELECCIONAR_TRANSFERENCIA", ctx(), efectos)).toBe(
      "PENDIENTE_PAGO",
    );
    expect(efectos.mostrarDatosBancarios).toHaveBeenCalledOnce();
  });

  it("PENDIENTE_PAGO + PAGO_APROBADO (kushki) -> CONFIRMADA (envía confirmación)", () => {
    const efectos = efectosEspia();
    const c = ctx({ metodoPago: "kushki" });
    expect(transicionar("PENDIENTE_PAGO", "PAGO_APROBADO", c, efectos)).toBe("CONFIRMADA");
    expect(efectos.enviarConfirmacion).toHaveBeenCalledOnce();
  });

  it("PENDIENTE_PAGO + PAGO_APROBADO (transferencia) -> guardia no satisfecha", () => {
    expect(() =>
      transicionar("PENDIENTE_PAGO", "PAGO_APROBADO", ctx({ metodoPago: "transferencia" })),
    ).toThrow(/Guardia no satisfecha/);
  });

  it("PENDIENTE_PAGO + PAGO_RECHAZADO (kushki) -> RECHAZADA", () => {
    expect(
      transicionar("PENDIENTE_PAGO", "PAGO_RECHAZADO", ctx({ metodoPago: "kushki" })),
    ).toBe("RECHAZADA");
  });

  it("PENDIENTE_PAGO + COMPROBANTE_SUBIDO (transferencia) -> PENDIENTE_VERIFICACION (notifica al gestor)", () => {
    const efectos = efectosEspia();
    const c = ctx({ metodoPago: "transferencia" });
    expect(transicionar("PENDIENTE_PAGO", "COMPROBANTE_SUBIDO", c, efectos)).toBe(
      "PENDIENTE_VERIFICACION",
    );
    expect(efectos.notificarGestorReservas).toHaveBeenCalledOnce();
  });

  it("PENDIENTE_PAGO + TIEMPO_EXPIRADO -> EXPIRADA (libera cupo)", () => {
    const efectos = efectosEspia();
    expect(transicionar("PENDIENTE_PAGO", "TIEMPO_EXPIRADO", ctx(), efectos)).toBe("EXPIRADA");
    expect(efectos.liberarCupo).toHaveBeenCalledOnce();
  });

  it("PENDIENTE_VERIFICACION + COMPROBANTE_VERIFICADO -> CONFIRMADA (envía confirmación)", () => {
    const efectos = efectosEspia();
    expect(
      transicionar("PENDIENTE_VERIFICACION", "COMPROBANTE_VERIFICADO", ctx(), efectos),
    ).toBe("CONFIRMADA");
    expect(efectos.enviarConfirmacion).toHaveBeenCalledOnce();
  });

  it("PENDIENTE_VERIFICACION + COMPROBANTE_RECHAZADO -> RECHAZADA (notifica al cliente)", () => {
    const efectos = efectosEspia();
    expect(
      transicionar("PENDIENTE_VERIFICACION", "COMPROBANTE_RECHAZADO", ctx(), efectos),
    ).toBe("RECHAZADA");
    expect(efectos.notificarClienteRechazo).toHaveBeenCalledOnce();
  });

  it("PENDIENTE_VERIFICACION + TIEMPO_EXPIRADO -> EXPIRADA (alerta interna y libera cupo)", () => {
    const efectos = efectosEspia();
    expect(transicionar("PENDIENTE_VERIFICACION", "TIEMPO_EXPIRADO", ctx(), efectos)).toBe(
      "EXPIRADA",
    );
    expect(efectos.alertarVerificacionExpirada).toHaveBeenCalledOnce();
    expect(efectos.liberarCupo).toHaveBeenCalledOnce();
  });

  it("RECHAZADA + SELECCIONAR_PAGO_KUSHKI -> PENDIENTE_PAGO (reintento)", () => {
    expect(transicionar("RECHAZADA", "SELECCIONAR_PAGO_KUSHKI", ctx())).toBe("PENDIENTE_PAGO");
  });

  it("RECHAZADA + SELECCIONAR_TRANSFERENCIA -> PENDIENTE_PAGO (muestra datos bancarios)", () => {
    const efectos = efectosEspia();
    expect(transicionar("RECHAZADA", "SELECCIONAR_TRANSFERENCIA", ctx(), efectos)).toBe(
      "PENDIENTE_PAGO",
    );
    expect(efectos.mostrarDatosBancarios).toHaveBeenCalledOnce();
  });

  it("CONFIRMADA + CLIENTE_CANCELA con >=24h -> REEMBOLSO_PENDIENTE (calcula % de reembolso)", () => {
    const efectos = efectosEspia();
    const c = ctx({ horasHastaExperiencia: 30 });
    expect(transicionar("CONFIRMADA", "CLIENTE_CANCELA", c, efectos)).toBe(
      "REEMBOLSO_PENDIENTE",
    );
    expect(efectos.calcularReembolsoParcial).toHaveBeenCalledOnce();
  });

  it("CONFIRMADA + CLIENTE_CANCELA con <24h -> CANCELADA_CLIENTE (sin reembolso)", () => {
    const efectos = efectosEspia();
    const c = ctx({ horasHastaExperiencia: 5 });
    expect(transicionar("CONFIRMADA", "CLIENTE_CANCELA", c, efectos)).toBe("CANCELADA_CLIENTE");
    expect(efectos.calcularReembolsoParcial).not.toHaveBeenCalled();
  });

  it("POL-002: el umbral de reembolso parcial es configurable (no hardcodeado a 24)", () => {
    // Con un umbral de 48h (vendría de PoliticaCancelacion en Strapi),
    // 30h ya no alcanza para reembolso.
    const c = ctx({ horasHastaExperiencia: 30, umbralReembolsoParcialHoras: 48 });
    expect(transicionar("CONFIRMADA", "CLIENTE_CANCELA", c)).toBe("CANCELADA_CLIENTE");
  });

  it("PENDIENTE_PAGO + CLIENTE_CANCELA -> CANCELADA_CLIENTE (POL-004, sin cargo)", () => {
    expect(transicionar("PENDIENTE_PAGO", "CLIENTE_CANCELA", ctx())).toBe("CANCELADA_CLIENTE");
  });

  it("PENDIENTE_VERIFICACION + CLIENTE_CANCELA -> CANCELADA_CLIENTE (POL-004, sin cargo)", () => {
    expect(transicionar("PENDIENTE_VERIFICACION", "CLIENTE_CANCELA", ctx())).toBe(
      "CANCELADA_CLIENTE",
    );
  });

  it("CONFIRMADA + HACIENDA_CANCELA -> REEMBOLSO_PENDIENTE (100% o reprogramación)", () => {
    const efectos = efectosEspia();
    expect(transicionar("CONFIRMADA", "HACIENDA_CANCELA", ctx(), efectos)).toBe(
      "REEMBOLSO_PENDIENTE",
    );
    expect(efectos.reembolsoTotalOReprogramacion).toHaveBeenCalledOnce();
  });

  it("CONFIRMADA + CLIENTE_NO_SHOW (fecha pasada, sin asistencia) -> NO_SHOW", () => {
    const c = ctx({ horasHastaExperiencia: -2, asistenciaRegistrada: false });
    expect(transicionar("CONFIRMADA", "CLIENTE_NO_SHOW", c)).toBe("NO_SHOW");
  });

  it("CONFIRMADA + CLIENTE_NO_SHOW con fecha futura -> guardia no satisfecha", () => {
    expect(() =>
      transicionar("CONFIRMADA", "CLIENTE_NO_SHOW", ctx({ horasHastaExperiencia: 3 })),
    ).toThrow(/Guardia no satisfecha/);
  });

  it("CONFIRMADA + FECHA_EXPERIENCIA_ALCANZADA con asistencia -> COMPLETADA (cierra ciclo de vida)", () => {
    const efectos = efectosEspia();
    const c = ctx({ asistenciaRegistrada: true });
    expect(transicionar("CONFIRMADA", "FECHA_EXPERIENCIA_ALCANZADA", c, efectos)).toBe(
      "COMPLETADA",
    );
    expect(efectos.cerrarCicloDeVida).toHaveBeenCalledOnce();
  });

  it("CONFIRMADA + FECHA_EXPERIENCIA_ALCANZADA sin asistencia -> guardia no satisfecha", () => {
    expect(() =>
      transicionar("CONFIRMADA", "FECHA_EXPERIENCIA_ALCANZADA", ctx({ asistenciaRegistrada: false })),
    ).toThrow(/Guardia no satisfecha/);
  });

  it("REEMBOLSO_PENDIENTE + REEMBOLSO_PROCESADO -> REEMBOLSADA (ejecuta el reembolso)", () => {
    const efectos = efectosEspia();
    expect(transicionar("REEMBOLSO_PENDIENTE", "REEMBOLSO_PROCESADO", ctx(), efectos)).toBe(
      "REEMBOLSADA",
    );
    expect(efectos.ejecutarReembolso).toHaveBeenCalledOnce();
  });
});

describe("reserva.fsm — criterios de aceptación", () => {
  it("una transición no listada en la tabla lanza un error explícito (nunca falla en silencio)", () => {
    expect(() => transicionar("INICIADA", "PAGO_APROBADO", ctx())).toThrow(/Transición inválida/);
    expect(() => transicionar("COMPLETADA", "CLIENTE_CANCELA", ctx())).toThrow(
      /Transición inválida/,
    );
  });

  it("los estados finales no tienen ninguna transición de salida", () => {
    const finales = [
      "CANCELADA_CLIENTE",
      "CANCELADA_HACIENDA",
      "REEMBOLSADA",
      "COMPLETADA",
      "EXPIRADA",
      "NO_SHOW",
    ] as const;

    for (const estado of finales) {
      expect(() => transicionar(estado, "PAGO_APROBADO", ctx())).toThrow(/Transición inválida/);
    }
  });
});
