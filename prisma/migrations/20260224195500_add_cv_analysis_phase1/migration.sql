-- CreateEnum
CREATE TYPE "EstadoAnalisisCv" AS ENUM ('PROCESANDO', 'COMPLETADO', 'FALLIDO');

-- CreateEnum
CREATE TYPE "FuenteAnalisisCv" AS ENUM ('INTERNAL', 'PDF');

-- CreateTable
CREATE TABLE "hoja_de_vida_analisis" (
    "id" UUID NOT NULL,
    "usuario_id" UUID NOT NULL,
    "hoja_de_vida_id" UUID NOT NULL,
    "fuente" "FuenteAnalisisCv" NOT NULL,
    "estado" "EstadoAnalisisCv" NOT NULL DEFAULT 'PROCESANDO',
    "puntaje_completitud" DECIMAL(5,2),
    "puntaje_calidad" DECIMAL(5,2),
    "resumen" JSONB,
    "extraccion" JSONB,
    "secciones" JSONB,
    "ats" JSONB,
    "error_code" TEXT,
    "error_detalle" JSONB,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,
    "finalizado_en" TIMESTAMP(3),

    CONSTRAINT "hoja_de_vida_analisis_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "hoja_de_vida_analisis_usuario_id_creado_en_idx" ON "hoja_de_vida_analisis"("usuario_id", "creado_en");

-- CreateIndex
CREATE INDEX "hoja_de_vida_analisis_usuario_id_fuente_creado_en_idx" ON "hoja_de_vida_analisis"("usuario_id", "fuente", "creado_en");

-- CreateIndex
CREATE INDEX "hoja_de_vida_analisis_hoja_de_vida_id_creado_en_idx" ON "hoja_de_vida_analisis"("hoja_de_vida_id", "creado_en");

-- AddForeignKey
ALTER TABLE "hoja_de_vida_analisis" ADD CONSTRAINT "hoja_de_vida_analisis_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "autenticacion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hoja_de_vida_analisis" ADD CONSTRAINT "hoja_de_vida_analisis_hoja_de_vida_id_fkey" FOREIGN KEY ("hoja_de_vida_id") REFERENCES "hoja_de_vida"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
