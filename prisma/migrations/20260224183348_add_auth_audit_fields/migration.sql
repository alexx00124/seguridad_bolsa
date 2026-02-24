-- CreateEnum
CREATE TYPE "ResultadoLogin" AS ENUM ('EXITOSO', 'FALLIDO');

-- AlterTable
ALTER TABLE "autenticacion" ADD COLUMN     "acepto_terminos_en" TIMESTAMP(3),
ADD COLUMN     "bloqueado_hasta" TIMESTAMP(3),
ADD COLUMN     "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "intentos_fallidos" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "ultimo_intento_fallido" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "sesiones" ADD COLUMN     "ultima_actividad" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateTable
CREATE TABLE "intentos_login" (
    "id" UUID NOT NULL,
    "usuario_id" UUID,
    "email" TEXT NOT NULL,
    "resultado" "ResultadoLogin" NOT NULL,
    "ip" TEXT,
    "user_agent" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "intentos_login_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "token_recuperacion" (
    "id" UUID NOT NULL,
    "usuario_id" UUID NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expira_en" TIMESTAMP(3) NOT NULL,
    "usado" BOOLEAN NOT NULL DEFAULT false,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "token_recuperacion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "intentos_login_usuario_id_creado_en_idx" ON "intentos_login"("usuario_id", "creado_en");

-- CreateIndex
CREATE INDEX "intentos_login_email_creado_en_idx" ON "intentos_login"("email", "creado_en");

-- CreateIndex
CREATE INDEX "intentos_login_creado_en_idx" ON "intentos_login"("creado_en");

-- CreateIndex
CREATE INDEX "token_recuperacion_token_hash_idx" ON "token_recuperacion"("token_hash");

-- CreateIndex
CREATE INDEX "token_recuperacion_usuario_id_idx" ON "token_recuperacion"("usuario_id");

-- CreateIndex
CREATE INDEX "sesiones_ultima_actividad_idx" ON "sesiones"("ultima_actividad");

-- AddForeignKey
ALTER TABLE "intentos_login" ADD CONSTRAINT "intentos_login_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "autenticacion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "token_recuperacion" ADD CONSTRAINT "token_recuperacion_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "autenticacion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
