-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "searchText" TEXT NOT NULL DEFAULT '';

-- Esamų gaminių paieškos teksto užpildymas (lietuviški diakritikai).
UPDATE "Product"
SET "searchText" = lower(translate(
  coalesce("name", '') || ' ' || coalesce("shortDescription", '') || ' ' ||
  coalesce("description", '') || ' ' || coalesce("sku", ''),
  'ąčęėįšųūžĄČĘĖĮŠŲŪŽ',
  'aceeisuuzACEEISUUZ'
));
