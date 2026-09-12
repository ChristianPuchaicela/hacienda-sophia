// @spec-anchor: pagos/transferencia-bancaria
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { existsSync, mkdirSync, unlink } from 'node:fs';
import { extname, join } from 'node:path';
import { ReservasService } from '../../reservas/reservas.service.js';
import { TIPOS_PERMITIDOS, TransferenciaService } from './transferencia.service.js';

// Carpeta local para comprobantes (PAG-006). No hay storage en la nube
// definido todavía para este proyecto — ver nota de implementación en
// specs/04-pagos-y-reservas/transferencia-bancaria.md. Queda fuera de git
// (backend/.gitignore) y, por ahora, sin control de acceso por rol: el
// backend no tiene autenticación/RBAC implementado todavía (ningún spec
// de auth existe en specs/), así que el criterio de aceptación "acceso
// restringido a Gestor de Reservas y Super Admin" no puede cumplirse aún.
const CARPETA_COMPROBANTES = join(process.cwd(), 'uploads', 'comprobantes');

@Controller('payments/transferencia')
export class TransferenciaController {
  constructor(
    private readonly transferenciaService: TransferenciaService,
    private readonly reservasService: ReservasService,
  ) {}

  /** PAG-005 — Datos bancarios + referencia única para mostrarle al cliente. */
  @Get('datos-bancarios')
  datosBancarios(@Query('reservaId') reservaId: string, @Query('montoUsd') montoUsd: string) {
    if (!reservaId) {
      throw new BadRequestException('Falta reservaId');
    }
    const monto = Number(montoUsd);
    if (!Number.isFinite(monto) || monto <= 0) {
      throw new BadRequestException('montoUsd inválido');
    }
    return this.transferenciaService.datosBancarios(reservaId, monto);
  }

  /**
   * PAG-006 — Recibe el comprobante (JPG/PNG/PDF, máx 5MB — validado acá
   * y también por el cliente antes de subir, ver criterio de aceptación).
   * Dispara `COMPROBANTE_SUBIDO` (pagos/fsm-reserva) sobre la Reserva
   * indicada, que pasa a PENDIENTE_VERIFICACION y notifica al Gestor de
   * Reservas (PAG-007).
   */
  @Post('comprobante')
  @UseInterceptors(
    FileInterceptor('comprobante', {
      storage: diskStorage({
        destination: (_req, _file, callback) => {
          if (!existsSync(CARPETA_COMPROBANTES)) {
            mkdirSync(CARPETA_COMPROBANTES, { recursive: true });
          }
          callback(null, CARPETA_COMPROBANTES);
        },
        filename: (_req, file, callback) => {
          const sufijo = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          callback(null, `${sufijo}${extname(file.originalname)}`);
        },
      }),
      // Rechaza el tipo ANTES de escribir a disco (evita archivos huérfanos
      // de formatos inválidos) — el límite de tamaño no se puede aplicar
      // acá todavía porque `file.size` no está disponible hasta terminar
      // de recibir el stream, por eso ese chequeo va después, en el
      // handler, con limpieza manual del archivo si falla.
      fileFilter: (_req, file, callback) => {
        if (!TIPOS_PERMITIDOS.has(file.mimetype)) {
          callback(new BadRequestException('Formato no permitido. Usa JPG, PNG o PDF.'), false);
          return;
        }
        callback(null, true);
      },
      // Límite generoso (no los 5MB de PAG-006): es solo un freno anti-abuso
      // a nivel de multer. El límite real de 5MB lo aplica y explica con un
      // mensaje claro `validarComprobante` más abajo — si dejamos que multer
      // corte justo en 5MB, su propio error (no el nuestro) es el que llega
      // al cliente.
      limits: { fileSize: 15 * 1024 * 1024 },
    }),
  )
  async subirComprobante(
    @Body('reservaId') reservaId: string | undefined,
    @UploadedFile() archivo?: Express.Multer.File,
  ) {
    if (!archivo) {
      throw new BadRequestException('Falta el archivo del comprobante');
    }

    const validacion = this.transferenciaService.validarComprobante(archivo);
    if (!validacion.valido) {
      // El tipo ya se filtró en `fileFilter`; lo único que puede fallar
      // acá es el tamaño — y para entonces multer ya escribió el archivo
      // completo a disco. Hay que borrarlo para no dejar huérfanos.
      unlink(archivo.path, () => {});
      throw new BadRequestException(validacion.error);
    }

    if (!reservaId) {
      unlink(archivo.path, () => {});
      throw new BadRequestException('Falta reservaId');
    }

    try {
      await this.reservasService.marcarComprobanteSubido(reservaId, archivo.filename);
    } catch (error) {
      // La reserva no existe, o no está en un estado que acepte este
      // evento (ej. ya tiene comprobante, o eligió Kushki) — el archivo ya
      // se guardó pero no queda enlazado a nada; se borra para no dejarlo
      // huérfano.
      unlink(archivo.path, () => {});
      if (error instanceof NotFoundException) throw error;
      throw new BadRequestException((error as Error).message);
    }

    return { recibido: true, archivo: archivo.filename };
  }
}
