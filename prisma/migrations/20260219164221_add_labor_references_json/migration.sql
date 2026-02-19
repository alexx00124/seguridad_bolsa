/*
  Warnings:

  - The `referencias_laborales` column on the `hoja_de_vida` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "hoja_de_vida" DROP COLUMN "referencias_laborales",
ADD COLUMN     "referencias_laborales" JSONB;
