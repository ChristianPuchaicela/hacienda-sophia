-- CreateEnum
CREATE TYPE "ReservaEstado" AS ENUM ('INICIADA', 'PENDIENTE_PAGO', 'PENDIENTE_VERIFICACION', 'CONFIRMADA', 'RECHAZADA', 'CANCELADA_CLIENTE', 'CANCELADA_HACIENDA', 'REEMBOLSO_PENDIENTE', 'REEMBOLSADA', 'COMPLETADA', 'EXPIRADA', 'NO_SHOW');

-- CreateEnum
CREATE TYPE "MetodoPago" AS ENUM ('KUSHKI', 'TRANSFERENCIA');

-- CreateTable
CREATE TABLE "Reserva" (
    "id" TEXT NOT NULL,
    "experienciaId" INTEGER,
    "eventoId" INTEGER,
    "fecha" TIMESTAMP(3) NOT NULL,
    "personas" INTEGER NOT NULL,
    "clienteNombre" TEXT NOT NULL,
    "clienteEmail" TEXT NOT NULL,
    "clienteTelefono" TEXT,
    "estado" "ReservaEstado" NOT NULL DEFAULT 'INICIADA',
    "metodoPago" "MetodoPago",
    "montoCentavos" INTEGER NOT NULL,
    "comprobanteArchivo" TEXT,
    "kushkiTicketNumber" TEXT,
    "asistenciaRegistrada" BOOLEAN,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Reserva_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Reserva_experienciaId_fecha_idx" ON "Reserva"("experienciaId", "fecha");

-- CreateIndex
CREATE INDEX "Reserva_eventoId_fecha_idx" ON "Reserva"("eventoId", "fecha");

-- CreateIndex
CREATE INDEX "Reserva_estado_idx" ON "Reserva"("estado");
