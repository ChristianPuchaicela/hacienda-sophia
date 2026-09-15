// @spec-anchor: funcionales/motor-reservas
import { Injectable, Logger } from '@nestjs/common';
import { createTestAccount, createTransport, getTestMessageUrl } from 'nodemailer';
import type { Transporter } from 'nodemailer';

export interface ReservaEmailData {
  id: string;
  clienteNombre: string;
  clienteEmail: string;
  fecha: Date;
  personas: number;
  montoCentavos: number;
}

/**
 * RF-008 — Confirmación por correo del resultado de la reserva. El
 * cliente todavía no entregó credenciales SMTP reales (mismo tipo de
 * espera que con Kushki/datos bancarios). Mientras tanto, si no hay
 * `SMTP_HOST` configurado, se usa una cuenta de prueba de Ethereal
 * (https://ethereal.email) generada al vuelo — gratis, sin credenciales
 * de nadie, y cada envío deja un preview URL real en el log para
 * verificar que el correo efectivamente se compuso y "envió" bien. El
 * paso a producción es solo configurar `SMTP_HOST`/`SMTP_USER`/`SMTP_PASS`.
 *
 * El envío de WhatsApp que menciona RF-008 es explícitamente "opcional" en
 * el spec y no está implementado — no hay ninguna integración de WhatsApp
 * Business API en este proyecto todavía (el `wa.me` del frontend es solo
 * un link de contacto estático, no una API de mensajería).
 */
@Injectable()
export class ConfirmacionEmailService {
  private readonly logger = new Logger(ConfirmacionEmailService.name);
  private transporterPromise: Promise<Transporter> | null = null;

  private get remitente(): string {
    return process.env.SMTP_FROM ?? '"Hacienda Sophia" <reservas@haciendasophia.com>';
  }

  async enviarConfirmacion(reserva: ReservaEmailData): Promise<void> {
    await this.enviar({
      to: reserva.clienteEmail,
      subject: 'Tu reserva en Hacienda Sophia está confirmada',
      text: [
        `Hola ${reserva.clienteNombre},`,
        '',
        `Tu reserva #${reserva.id} quedó confirmada.`,
        `Fecha: ${reserva.fecha.toLocaleString('es-EC')}`,
        `Personas: ${reserva.personas}`,
        `Monto pagado: $${(reserva.montoCentavos / 100).toFixed(2)} USD`,
        '',
        '¡Te esperamos en Hacienda Sophia!',
        '',
        // Único lugar donde el cliente puede ver/cancelar su reserva
        // (no hay cuentas de usuario todavía) — sin este link en el
        // correo, no tiene forma de encontrar esa página en el sitio.
        `¿Necesitas cancelarla o pedir un reembolso? Entra a: ${this.urlMiReserva(reserva.id, reserva.clienteEmail)}`,
      ].join('\n'),
    });
  }

  private urlMiReserva(reservaId: string, clienteEmail: string): string {
    const base = process.env.FRONTEND_URL ?? 'http://localhost:3000';
    const query = new URLSearchParams({ reservaId, email: clienteEmail });
    return `${base}/mi-reserva?${query}`;
  }

  async notificarRechazo(reserva: Pick<ReservaEmailData, 'id' | 'clienteNombre' | 'clienteEmail'>, motivo: string): Promise<void> {
    await this.enviar({
      to: reserva.clienteEmail,
      subject: 'No pudimos confirmar tu reserva en Hacienda Sophia',
      text: [
        `Hola ${reserva.clienteNombre},`,
        '',
        `Tu reserva #${reserva.id} no pudo confirmarse: ${motivo}`,
        'Puedes intentar de nuevo desde el mismo enlace de reserva.',
      ].join('\n'),
    });
  }

  /** PAG-007 — avisa al Gestor de Reservas que hay un comprobante nuevo
   * por revisar. `GESTOR_RESERVAS_EMAIL` no está configurado todavía (no
   * hay lista de staff/roles definida) — sin esa variable, solo se loguea. */
  async notificarGestorNuevoComprobante(reservaId: string): Promise<void> {
    const destino = process.env.GESTOR_RESERVAS_EMAIL;
    if (!destino) {
      this.logger.warn(
        `GESTOR_RESERVAS_EMAIL no configurado: no se notificó el comprobante de la reserva ${reservaId}.`,
      );
      return;
    }
    await this.enviar({
      to: destino,
      subject: `Comprobante pendiente de verificar — reserva ${reservaId}`,
      text: `La reserva ${reservaId} subió un comprobante de transferencia y espera verificación.`,
    });
  }

  /** arquitectura/operacion-produccion (auditoría 2026-09-14) — antes un
   * webhook que terminaba en `resultado: 'error'` (la transición de la
   * FSM falló) solo quedaba consultable en `WebhookEvento`, sin avisar a
   * nadie activamente. Mismo destinatario que `notificarGestorNuevoComprobante`
   * (`GESTOR_RESERVAS_EMAIL`) — sin configurar, solo se loguea, igual que
   * el resto de las notificaciones de este servicio. */
  async notificarErrorWebhook(detalle: string): Promise<void> {
    const destino = process.env.GESTOR_RESERVAS_EMAIL;
    if (!destino) {
      this.logger.warn(`GESTOR_RESERVAS_EMAIL no configurado: no se notificó el error de webhook (${detalle}).`);
      return;
    }
    await this.enviar({
      to: destino,
      subject: 'Hacienda Sophia — falló el procesamiento de un webhook de pago',
      text: [
        'Un webhook de Kushki se recibió y se autenticó correctamente, pero',
        'falló al aplicar su efecto sobre la reserva asociada.',
        '',
        detalle,
        '',
        'Revisa la tabla WebhookEvento (resultado = \'error\') para el payload completo.',
      ].join('\n'),
    });
  }

  private async enviar(mensaje: { to: string; subject: string; text: string }): Promise<void> {
    const transporter = await this.obtenerTransporter();
    const info = await transporter.sendMail({ from: this.remitente, ...mensaje });
    const preview = getTestMessageUrl(info);
    if (preview) {
      this.logger.log(`Email "${mensaje.subject}" (sandbox Ethereal) — preview: ${preview}`);
    }
  }

  private obtenerTransporter(): Promise<Transporter> {
    if (!this.transporterPromise) {
      this.transporterPromise = this.crearTransporter();
    }
    return this.transporterPromise;
  }

  private async crearTransporter(): Promise<Transporter> {
    if (process.env.SMTP_HOST) {
      return createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT ?? 587),
        secure: process.env.SMTP_SECURE === 'true',
        auth: process.env.SMTP_USER
          ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
          : undefined,
      });
    }

    const cuentaPrueba = await createTestAccount();
    this.logger.warn(
      `SMTP_HOST no configurado: usando cuenta de prueba Ethereal (${cuentaPrueba.user}). ` +
        'Los correos no llegan a destinatarios reales — revisa el preview URL de cada envío en el log.',
    );
    return createTransport({
      host: cuentaPrueba.smtp.host,
      port: cuentaPrueba.smtp.port,
      secure: cuentaPrueba.smtp.secure,
      auth: { user: cuentaPrueba.user, pass: cuentaPrueba.pass },
    });
  }
}
