-- SW-004: bendras katalogas su isPublished / isOnline, hierarchinės kategorijos
-- ir supaprastinti gaminių variantai.

-- Kategorijų hierarchija
ALTER TABLE "Category" ADD COLUMN "parentId" TEXT;
CREATE INDEX "Category_parentId_idx" ON "Category"("parentId");
ALTER TABLE "Category" ADD CONSTRAINT "Category_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Produkto publikavimas, paskirtis ir neprivaloma kaina
ALTER TABLE "Product" ADD COLUMN "isOnline" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Product" ADD COLUMN "variantName" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Product" ALTER COLUMN "priceCents" DROP NOT NULL;

-- Esamų duomenų perkėlimas:
--   ONLINE       -> internetinė prekė
--   IN_STORE_ONLY -> reprezentacinė prekė
--   SOLD_OUT     -> internetinė prekė, bet viešai nepublikuota (duomenys išlieka)
UPDATE "Product"
SET "isOnline" = CASE WHEN "availability" = 'IN_STORE_ONLY' THEN false ELSE true END;

UPDATE "Product"
SET "isPublished" = false
WHERE "availability" = 'SOLD_OUT';

ALTER TABLE "Product" DROP COLUMN "availability";
DROP TYPE "ProductAvailability";

CREATE INDEX "Product_isPublished_isOnline_idx" ON "Product"("isPublished", "isOnline");

-- Supaprastinti gaminių variantai
CREATE TABLE "ProductVariant" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "composition" TEXT NOT NULL DEFAULT '',
    "allergens" TEXT NOT NULL DEFAULT '',
    "nutrition" TEXT NOT NULL DEFAULT '',
    "imageId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductVariant_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ProductVariant_productId_position_idx" ON "ProductVariant"("productId", "position");

ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_imageId_fkey" FOREIGN KEY ("imageId") REFERENCES "ProductImage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Užsakymo eilutės momento kopija apie pasirinktą variantą
ALTER TABLE "OrderItem" ADD COLUMN "variantId" TEXT;
ALTER TABLE "OrderItem" ADD COLUMN "variantName" TEXT NOT NULL DEFAULT '';
ALTER TABLE "OrderItem" ADD COLUMN "variantSnapshot" JSONB;

CREATE INDEX "OrderItem_variantId_idx" ON "OrderItem"("variantId");
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
