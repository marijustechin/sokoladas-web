-- SW-005: vienas gaminio aprašymas ir originalių nuotraukų išsaugojimas.

-- Jei aprašymas tuščias, trumpą aprašymą išsaugome kaip aprašymo dalį prieš
-- šalinant atskirą lauką.
UPDATE "Product"
SET "description" = "shortDescription" || E'\n\n' || "description"
WHERE "description" = '' AND "shortDescription" <> '';

ALTER TABLE "Product" DROP COLUMN "shortDescription";

ALTER TABLE "ProductImage" ADD COLUMN "originalPath" TEXT;
ALTER TABLE "ProductImage" ADD COLUMN "originalFilename" TEXT;
ALTER TABLE "ProductImage" ADD COLUMN "originalMime" TEXT;
ALTER TABLE "ProductImage" ADD COLUMN "originalSize" INTEGER;
