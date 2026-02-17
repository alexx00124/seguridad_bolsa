-- Add file reference columns to hoja_de_vida
ALTER TABLE "hoja_de_vida" ADD COLUMN "profile_image_key" TEXT;
ALTER TABLE "hoja_de_vida" ADD COLUMN "profile_image_mime" TEXT;
ALTER TABLE "hoja_de_vida" ADD COLUMN "profile_image_size" INTEGER;
ALTER TABLE "hoja_de_vida" ADD COLUMN "cv_pdf_key" TEXT;
ALTER TABLE "hoja_de_vida" ADD COLUMN "cv_pdf_mime" TEXT;
ALTER TABLE "hoja_de_vida" ADD COLUMN "cv_pdf_size" INTEGER;
