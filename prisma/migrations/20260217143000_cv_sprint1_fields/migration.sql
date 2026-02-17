-- CreateEnum
CREATE TYPE "EstadoHojaDeVida" AS ENUM ('BORRADOR', 'LISTA');

-- Add columns to hoja_de_vida
ALTER TABLE "hoja_de_vida" ADD COLUMN "primer_nombre" TEXT;
ALTER TABLE "hoja_de_vida" ADD COLUMN "segundo_nombre" TEXT;
ALTER TABLE "hoja_de_vida" ADD COLUMN "primer_apellido" TEXT;
ALTER TABLE "hoja_de_vida" ADD COLUMN "segundo_apellido" TEXT;
ALTER TABLE "hoja_de_vida" ADD COLUMN "estado" "EstadoHojaDeVida" NOT NULL DEFAULT 'BORRADOR';
ALTER TABLE "hoja_de_vida" ADD COLUMN "visible_empresas" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "hoja_de_vida" ADD COLUMN "activa" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "hoja_de_vida" ADD COLUMN "datos_sensibles" JSONB;
ALTER TABLE "hoja_de_vida" ADD COLUMN "habilidades_blandas" TEXT;
ALTER TABLE "hoja_de_vida" ADD COLUMN "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "hoja_de_vida" ADD COLUMN "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "hoja_de_vida" ADD COLUMN "deleted_at" TIMESTAMP(3);

-- Indexes
CREATE UNIQUE INDEX "hoja_de_vida_usuario_id_key" ON "hoja_de_vida"("usuario_id");
CREATE INDEX "hoja_de_vida_estado_idx" ON "hoja_de_vida"("estado");
CREATE INDEX "hoja_de_vida_visible_empresas_idx" ON "hoja_de_vida"("visible_empresas");
CREATE INDEX "hoja_de_vida_deleted_at_idx" ON "hoja_de_vida"("deleted_at");
