-- CreateEnum
CREATE TYPE "TipoAdjuntoCv" AS ENUM ('CERTIFICACION', 'SOPORTE');

-- CreateEnum
CREATE TYPE "EstadoAdjuntoCv" AS ENUM ('SUBIDO', 'VALIDADO', 'RECHAZADO', 'ELIMINADO');

-- CreateEnum
CREATE TYPE "AccionAuditoriaCv" AS ENUM ('CREATE', 'UPDATE', 'DELETE');

-- CreateTable
CREATE TABLE "hoja_de_vida_adjuntos" (
    "id" UUID NOT NULL,
    "hoja_de_vida_id" UUID NOT NULL,
    "tipo" "TipoAdjuntoCv" NOT NULL,
    "estado" "EstadoAdjuntoCv" NOT NULL DEFAULT 'SUBIDO',
    "archivo_nombre" TEXT,
    "mime" TEXT NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "storage_key" TEXT NOT NULL,
    "storage_bucket" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,
    "eliminado_en" TIMESTAMP(3),

    CONSTRAINT "hoja_de_vida_adjuntos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hoja_de_vida_auditoria" (
    "id" UUID NOT NULL,
    "hoja_de_vida_id" UUID NOT NULL,
    "usuario_id" UUID NOT NULL,
    "accion" "AccionAuditoriaCv" NOT NULL,
    "detalle" JSONB,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "hoja_de_vida_auditoria_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "hoja_de_vida_adjuntos_hoja_de_vida_id_idx" ON "hoja_de_vida_adjuntos"("hoja_de_vida_id");

-- CreateIndex
CREATE INDEX "hoja_de_vida_adjuntos_estado_idx" ON "hoja_de_vida_adjuntos"("estado");

-- CreateIndex
CREATE INDEX "hoja_de_vida_auditoria_usuario_id_creado_en_idx" ON "hoja_de_vida_auditoria"("usuario_id", "creado_en");

-- CreateIndex
CREATE INDEX "hoja_de_vida_auditoria_hoja_de_vida_id_creado_en_idx" ON "hoja_de_vida_auditoria"("hoja_de_vida_id", "creado_en");

-- AddForeignKey
ALTER TABLE "hoja_de_vida_adjuntos" ADD CONSTRAINT "hoja_de_vida_adjuntos_hoja_de_vida_id_fkey" FOREIGN KEY ("hoja_de_vida_id") REFERENCES "hoja_de_vida"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hoja_de_vida_auditoria" ADD CONSTRAINT "hoja_de_vida_auditoria_hoja_de_vida_id_fkey" FOREIGN KEY ("hoja_de_vida_id") REFERENCES "hoja_de_vida"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
