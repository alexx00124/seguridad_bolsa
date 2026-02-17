-- Add new name columns
ALTER TABLE "autenticacion" ADD COLUMN "primer_nombre" TEXT;
ALTER TABLE "autenticacion" ADD COLUMN "segundo_nombre" TEXT;
ALTER TABLE "autenticacion" ADD COLUMN "primer_apellido" TEXT;
ALTER TABLE "autenticacion" ADD COLUMN "segundo_apellido" TEXT;

-- Backfill data from nombres/apellidos
UPDATE "autenticacion"
SET "primer_nombre" = split_part("nombres", ' ', 1),
    "segundo_nombre" = NULLIF(trim(regexp_replace("nombres", '^\\S+\\s*', '')), ''),
    "primer_apellido" = split_part("apellidos", ' ', 1),
    "segundo_apellido" = NULLIF(trim(regexp_replace("apellidos", '^\\S+\\s*', '')), '');

-- Enforce required fields
ALTER TABLE "autenticacion" ALTER COLUMN "primer_nombre" SET NOT NULL;
ALTER TABLE "autenticacion" ALTER COLUMN "primer_apellido" SET NOT NULL;

-- Drop old columns
ALTER TABLE "autenticacion" DROP COLUMN "nombres";
ALTER TABLE "autenticacion" DROP COLUMN "apellidos";
