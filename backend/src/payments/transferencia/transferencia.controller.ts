// @spec-anchor: pagos/transferencia-bancaria
// @spec-anchor: arquitectura/autenticacion-backend
import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { createReadStream, existsSync, mkdirSync, unlink } from 'node:fs';
import { diskStorage } from 'multer';
import { basename, extname, join } from 'node:path';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard.js';
import { Roles } from '../../auth/roles.decorator.js';
import { RolesGuard } from '../../auth/roles.guard.js';
import { ReservasService } from '../../reservas/reservas.service.js';
import { TIPOS_PERMITIDOS, TransferenciaService } from './transferencia.service.js';

// Carpeta local para comprobantes (PAG-006). No hay storage en la nube
// definido todavía para este proyecto — ver nota de implementación en
// specs/04-pagos-y-reservas/transferencia-bancaria.md. Queda fuera de git
// (backend/.gitignore). El acceso restringido del criterio de aceptación
// ("solo Gestor de Reservas y Super Admin") ahora sí se cumple —
// `descargarComprobante` es el único lugar que lee este directorio.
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
      // ConflictException (pagos/fsm-reserva: carrera detectada por
      // optimistic locking) es un 409 real, no un 400 — no demotearlo.
      if (error instanceof NotFoundException || error instanceof ConflictException) throw error;
      throw new BadRequestException((error as Error).message);
    }

    return { recibido: true, archivo: archivo.filename };
  }

  /**
   * PAG-006/PAG-007 — el Gestor de Reservas descarga el comprobante para
   * verificarlo. Antes de esto no había ninguna forma de servir estos
   * archivos: quedaban en disco sin que nada los expusiera por HTTP.
   * Ahora que existe `arquitectura/autenticacion-backend`, el criterio de
   * aceptación original ("acceso restringido a Gestor de Reservas y
   * Super Admin") se puede cumplir de verdad — nunca se sirvió como
   * archivo estático público.
   */
  @Get('comprobante/:archivo')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('GESTOR_RESERVAS', 'SUPER_ADMIN')
  descargarComprobante(@Param('archivo') archivo: string): StreamableFile {
    // `basename` descarta cualquier `../` — nunca confiar el path tal
    // cual venga en la URL.
    const nombreSeguro = basename(archivo);
    const ruta = join(CARPETA_COMPROBANTES, nombreSeguro);
    if (!existsSync(ruta)) {
      throw new NotFoundException('Comprobante no encontrado');
    }
    // auditoría 2026-09-14: antes se servía sin `Content-Type`/
    // `Content-Disposition` explícitos — el navegador del Gestor de
    // Reservas podía renderizar el archivo inline en vez de descargarlo,
    // lo que agravaba un comprobante con contenido falsificado (ver
    // `TransferenciaService.validarComprobante`, que ahora además
    // verifica la firma real del archivo). `application/octet-stream` +
    // `attachment` fuerzan la descarga sin importar el tipo real.
    return new StreamableFile(createReadStream(ruta), {
      type: 'application/octet-stream',
      disposition: `attachment; filename="${nombreSeguro}"`,
    });
  }
}
