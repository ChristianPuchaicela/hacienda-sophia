var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var ConfirmacionEmailService_1;
import { Injectable, Logger } from '@nestjs/common';
import { createTestAccount, createTransport, getTestMessageUrl } from 'nodemailer';
let ConfirmacionEmailService = ConfirmacionEmailService_1 = class ConfirmacionEmailService {
    logger = new Logger(ConfirmacionEmailService_1.name);
    transporterPromise = null;
    get remitente() {
        return process.env.SMTP_FROM ?? '"Hacienda Sophia" <reservas@haciendasophia.com>';
    }
    async enviarConfirmacion(reserva) {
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
                `¿Necesitas cancelarla o pedir un reembolso? Entra a: ${this.urlMiReserva(reserva.id, reserva.clienteEmail)}`,
            ].join('\n'),
        });
    }
    urlMiReserva(reservaId, clienteEmail) {
        const base = process.env.FRONTEND_URL ?? 'http://localhost:3000';
        const query = new URLSearchParams({ reservaId, email: clienteEmail });
        return `${base}/mi-reserva?${query}`;
    }
    async notificarRechazo(reserva, motivo) {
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
    async notificarGestorNuevoComprobante(reservaId) {
        const destino = process.env.GESTOR_RESERVAS_EMAIL;
        if (!destino) {
            this.logger.warn(`GESTOR_RESERVAS_EMAIL no configurado: no se notificó el comprobante de la reserva ${reservaId}.`);
            return;
        }
        await this.enviar({
            to: destino,
            subject: `Comprobante pendiente de verificar — reserva ${reservaId}`,
            text: `La reserva ${reservaId} subió un comprobante de transferencia y espera verificación.`,
        });
    }
    async enviar(mensaje) {
        const transporter = await this.obtenerTransporter();
        const info = await transporter.sendMail({ from: this.remitente, ...mensaje });
        const preview = getTestMessageUrl(info);
        if (preview) {
            this.logger.log(`Email "${mensaje.subject}" (sandbox Ethereal) — preview: ${preview}`);
        }
    }
    obtenerTransporter() {
        if (!this.transporterPromise) {
            this.transporterPromise = this.crearTransporter();
        }
        return this.transporterPromise;
    }
    async crearTransporter() {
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
        this.logger.warn(`SMTP_HOST no configurado: usando cuenta de prueba Ethereal (${cuentaPrueba.user}). ` +
            'Los correos no llegan a destinatarios reales — revisa el preview URL de cada envío en el log.');
        return createTransport({
            host: cuentaPrueba.smtp.host,
            port: cuentaPrueba.smtp.port,
            secure: cuentaPrueba.smtp.secure,
            auth: { user: cuentaPrueba.user, pass: cuentaPrueba.pass },
        });
    }
};
ConfirmacionEmailService = ConfirmacionEmailService_1 = __decorate([
    Injectable()
], ConfirmacionEmailService);
export { ConfirmacionEmailService };
//# sourceMappingURL=confirmacion-email.service.js.map