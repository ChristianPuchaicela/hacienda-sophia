-- AlterTable
ALTER TABLE "Reserva" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "WebhookEvento" (
    "id" TEXT NOT NULL,
    "proveedor" TEXT NOT NULL,
    "evento" TEXT NOT NULL,
    "ticketNumber" TEXT,
    "reservaId" TEXT,
    "payloadCrudo" JSONB NOT NULL,
    "resultado" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WebhookEvento_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "WebhookEvento_reservaId_idx" ON "WebhookEvento"("reservaId");

-- CreateIndex
CREATE UNIQUE INDEX "WebhookEvento_proveedor_ticketNumber_evento_key" ON "WebhookEvento"("proveedor", "ticketNumber", "evento");
