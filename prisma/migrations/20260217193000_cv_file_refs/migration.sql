-- Add file reference columns to hoja_de_vida
ALTER TABLE "hoja_de_vida" ADD COLUMN IF NOT EXISTS "profile_image_key" TEXT;
ALTER TABLE "hoja_de_vida" ADD COLUMN IF NOT EXISTS "profile_image_mime" TEXT;
ALTER TABLE "hoja_de_vida" ADD COLUMN IF NOT EXISTS "profile_image_size" INTEGER;
ALTER TABLE "hoja_de_vida" ADD COLUMN IF NOT EXISTS "cv_pdf_key" TEXT;
ALTER TABLE "hoja_de_vida" ADD COLUMN IF NOT EXISTS "cv_pdf_mime" TEXT;
ALTER TABLE "hoja_de_vida" ADD COLUMN IF NOT EXISTS "cv_pdf_size" INTEGER;
ALTER TABLE "hoja_de_vida" ADD COLUMN IF NOT EXISTS "generated_pdf_key" TEXT;
ALTER TABLE "hoja_de_vida" ADD COLUMN IF NOT EXISTS "generated_pdf_mime" TEXT;
ALTER TABLE "hoja_de_vida" ADD COLUMN IF NOT EXISTS "generated_pdf_size" INTEGER;
ALTER TABLE "hoja_de_vida" ADD COLUMN IF NOT EXISTS "generated_pdf_hash" TEXT;
ALTER TABLE "hoja_de_vida" ADD COLUMN IF NOT EXISTS "generated_pdf_updated_at" TIMESTAMP(3);
