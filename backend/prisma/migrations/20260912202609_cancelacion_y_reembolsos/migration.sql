-- CreateEnum
CREATE TYPE "MotivoCancelacion" AS ENUM ('CLIENTE_CANCELA', 'HACIENDA_CANCELA');

-- AlterTable
ALTER TABLE "Reserva" ADD COLUMN     "motivoCancelacion" "MotivoCancelacion",
ADD COLUMN     "porcentajeReembolso" INTEGER;
