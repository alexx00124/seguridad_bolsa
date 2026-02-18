-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('ESTUDIANTE', 'FUNCIONARIO');

-- CreateEnum
CREATE TYPE "SubtipoEstudiante" AS ENUM ('ACTIVO', 'EGRESADO');

-- CreateEnum
CREATE TYPE "TipoDocumento" AS ENUM ('CC', 'CE', 'TI', 'PAS');

-- CreateEnum
CREATE TYPE "ModalidadTrabajo" AS ENUM ('PRESENCIAL', 'REMOTO', 'HIBRIDO');

-- CreateEnum
CREATE TYPE "EstadoHojaDeVida" AS ENUM ('BORRADOR', 'LISTA');

-- CreateTable
CREATE TABLE "autenticacion" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "contrasenia_incritada" TEXT NOT NULL,
    "rol" "Rol" NOT NULL,
    "tipo_documento" "TipoDocumento" NOT NULL,
    "numero_documento" TEXT NOT NULL,
    "primer_nombre" TEXT NOT NULL,
    "segundo_nombre" TEXT,
    "primer_apellido" TEXT NOT NULL,
    "segundo_apellido" TEXT,
    "subtipo_estudiante" "SubtipoEstudiante",

    CONSTRAINT "autenticacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sesiones" (
    "id" UUID NOT NULL,
    "usuario_id" UUID NOT NULL,
    "session_id" TEXT NOT NULL,
    "expira_en" TIMESTAMP(3) NOT NULL,
    "revocado" BOOLEAN NOT NULL DEFAULT false,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sesiones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hoja_de_vida" (
    "id" UUID NOT NULL,
    "usuario_id" UUID NOT NULL,
    "primer_nombre" TEXT,
    "segundo_nombre" TEXT,
    "primer_apellido" TEXT,
    "segundo_apellido" TEXT,
    "estado" "EstadoHojaDeVida" NOT NULL DEFAULT 'BORRADOR',
    "visible_empresas" BOOLEAN NOT NULL DEFAULT false,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "datos_sensibles" JSONB,
    "profile_image_key" TEXT,
    "profile_image_mime" TEXT,
    "profile_image_size" INTEGER,
    "cv_pdf_key" TEXT,
    "cv_pdf_mime" TEXT,
    "cv_pdf_size" INTEGER,
    "generated_pdf_key" TEXT,
    "generated_pdf_mime" TEXT,
    "generated_pdf_size" INTEGER,
    "generated_pdf_hash" TEXT,
    "generated_pdf_updated_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "titulo_profesional" TEXT,
    "resumen_profesional" TEXT,
    "telefono" TEXT,
    "email_contacto" TEXT,
    "pais" TEXT,
    "ciudad" TEXT,
    "portafolio" TEXT,
    "anios_experiencia" INTEGER,
    "nivel_educativo" TEXT,
    "habilidades" TEXT,
    "habilidades_blandas" TEXT,
    "experiencia" TEXT,
    "educacion" TEXT,
    "certificaciones" TEXT,
    "proyectos" TEXT,

    CONSTRAINT "hoja_de_vida_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trabajos" (
    "id" UUID NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "empresa" TEXT NOT NULL,
    "ubicacion" TEXT,
    "modalidad" "ModalidadTrabajo",
    "salario_min" DECIMAL(10,2),
    "salario_max" DECIMAL(10,2),
    "requisitos" JSONB,
    "habilidades_clave" JSONB,
    "fuente" TEXT,
    "url_original" TEXT,
    "scraping_id" UUID,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3),
    "actualizado_en" TIMESTAMP(3),

    CONSTRAINT "trabajos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analisis_coincidencia" (
    "id" UUID NOT NULL,
    "usuario_id" UUID NOT NULL,
    "hoja_vida_id" UUID NOT NULL,
    "trabajo_id" UUID NOT NULL,
    "puntaje" DECIMAL(3,2) NOT NULL,

    CONSTRAINT "analisis_coincidencia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recomendacion" (
    "id" UUID NOT NULL,
    "usuario_id" UUID NOT NULL,
    "analisis_coincidencia_id" UUID NOT NULL,
    "plan_estudio" TEXT NOT NULL,
    "recursos" JSONB,
    "duracion_semanas" INTEGER,
    "fecha_creacion" TIMESTAMP(3),

    CONSTRAINT "recomendacion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "autenticacion_email_key" ON "autenticacion"("email");

-- CreateIndex
CREATE UNIQUE INDEX "autenticacion_numero_documento_key" ON "autenticacion"("numero_documento");

-- CreateIndex
CREATE UNIQUE INDEX "sesiones_session_id_key" ON "sesiones"("session_id");

-- CreateIndex
CREATE INDEX "sesiones_usuario_id_idx" ON "sesiones"("usuario_id");

-- CreateIndex
CREATE UNIQUE INDEX "hoja_de_vida_usuario_id_key" ON "hoja_de_vida"("usuario_id");

-- CreateIndex
CREATE INDEX "hoja_de_vida_usuario_id_idx" ON "hoja_de_vida"("usuario_id");

-- CreateIndex
CREATE INDEX "hoja_de_vida_estado_idx" ON "hoja_de_vida"("estado");

-- CreateIndex
CREATE INDEX "hoja_de_vida_visible_empresas_idx" ON "hoja_de_vida"("visible_empresas");

-- CreateIndex
CREATE INDEX "hoja_de_vida_deleted_at_idx" ON "hoja_de_vida"("deleted_at");

-- CreateIndex
CREATE INDEX "analisis_coincidencia_usuario_id_idx" ON "analisis_coincidencia"("usuario_id");

-- CreateIndex
CREATE INDEX "analisis_coincidencia_hoja_vida_id_idx" ON "analisis_coincidencia"("hoja_vida_id");

-- CreateIndex
CREATE INDEX "analisis_coincidencia_trabajo_id_idx" ON "analisis_coincidencia"("trabajo_id");

-- CreateIndex
CREATE UNIQUE INDEX "recomendacion_analisis_coincidencia_id_key" ON "recomendacion"("analisis_coincidencia_id");

-- CreateIndex
CREATE INDEX "recomendacion_usuario_id_idx" ON "recomendacion"("usuario_id");

-- AddForeignKey
ALTER TABLE "sesiones" ADD CONSTRAINT "sesiones_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "autenticacion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hoja_de_vida" ADD CONSTRAINT "hoja_de_vida_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "autenticacion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analisis_coincidencia" ADD CONSTRAINT "analisis_coincidencia_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "autenticacion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analisis_coincidencia" ADD CONSTRAINT "analisis_coincidencia_hoja_vida_id_fkey" FOREIGN KEY ("hoja_vida_id") REFERENCES "hoja_de_vida"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analisis_coincidencia" ADD CONSTRAINT "analisis_coincidencia_trabajo_id_fkey" FOREIGN KEY ("trabajo_id") REFERENCES "trabajos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recomendacion" ADD CONSTRAINT "recomendacion_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "autenticacion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recomendacion" ADD CONSTRAINT "recomendacion_analisis_coincidencia_id_fkey" FOREIGN KEY ("analisis_coincidencia_id") REFERENCES "analisis_coincidencia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
