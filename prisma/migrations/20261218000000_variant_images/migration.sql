BEGIN;
ALTER TABLE "ProductVariant" ADD COLUMN "name" TEXT;

-- Preserve the current effective price. Missing sizes and images need owner input.
UPDATE "ProductVariant" AS v
SET "name" = concat_ws(' / ', v."colourLabel", NULLIF(v."sizeLabel", '')),
    "priceOverride" = COALESCE(v."priceOverride", p."basePrice")
FROM "Product" AS p WHERE p.id = v."productId";

CREATE TABLE "VariantImage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "variantId" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "format" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "VariantImage_variantId_fkey" FOREIGN KEY ("variantId")
      REFERENCES "ProductVariant"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "VariantImage_variantId_key" ON "VariantImage"("variantId");
CREATE UNIQUE INDEX "VariantImage_assetId_key" ON "VariantImage"("assetId");
CREATE UNIQUE INDEX "VariantImage_publicId_key" ON "VariantImage"("publicId");
COMMIT;
