-- CreateEnum
CREATE TYPE "StockStatus" AS ENUM ('AVAILABLE', 'SOLD_OUT');

-- CreateEnum
CREATE TYPE "PublicationState" AS ENUM ('DRAFT', 'PUBLISHED', 'HIDDEN', 'ARCHIVED');

-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "publicationState" "PublicationState" NOT NULL DEFAULT 'DRAFT',
    "availability" "StockStatus" NOT NULL DEFAULT 'AVAILABLE',
    "basePrice" DECIMAL(12,2) NOT NULL,
    "publishedAt" TIMESTAMPTZ(3),
    "archivedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductVariant" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "colourLabel" TEXT NOT NULL,
    "colourKey" TEXT NOT NULL,
    "colourHex" TEXT,
    "sizeLabel" TEXT,
    "sizeKey" TEXT NOT NULL DEFAULT '',
    "priceOverride" DECIMAL(12,2),
    "availability" "StockStatus" NOT NULL DEFAULT 'AVAILABLE',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "ProductVariant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductImage" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "format" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "alt" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProductImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BusinessSettings" (
    "id" TEXT NOT NULL DEFAULT 'store',
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "phone" TEXT NOT NULL DEFAULT '',
    "whatsapp" TEXT NOT NULL DEFAULT '',
    "currency" TEXT NOT NULL DEFAULT 'TZS',
    "timeZone" TEXT NOT NULL DEFAULT 'Africa/Dar_es_Salaam',
    "showSoldOut" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "BusinessSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "targetType" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MediaCleanup" (
    "id" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMPTZ(3) NOT NULL,
    "lastErrorCode" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "MediaCleanup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");

-- CreateIndex
CREATE INDEX "Product_categoryId_publicationState_publishedAt_idx" ON "Product"("categoryId", "publicationState", "publishedAt");

-- CreateIndex
CREATE INDEX "Product_publicationState_publishedAt_id_idx" ON "Product"("publicationState", "publishedAt", "id");

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_productId_colourKey_sizeKey_key" ON "ProductVariant"("productId", "colourKey", "sizeKey");

-- CreateIndex
CREATE UNIQUE INDEX "ProductImage_assetId_key" ON "ProductImage"("assetId");

-- CreateIndex
CREATE UNIQUE INDEX "ProductImage_publicId_key" ON "ProductImage"("publicId");

-- CreateIndex
CREATE INDEX "ProductImage_productId_sortOrder_id_idx" ON "ProductImage"("productId", "sortOrder", "id");

-- CreateIndex
CREATE INDEX "AuditLog_actorId_createdAt_idx" ON "AuditLog"("actorId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "MediaCleanup_publicId_key" ON "MediaCleanup"("publicId");

-- CreateIndex
CREATE INDEX "MediaCleanup_nextAttemptAt_idx" ON "MediaCleanup"("nextAttemptAt");

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductImage" ADD CONSTRAINT "ProductImage_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


ALTER TABLE "Category" ADD CONSTRAINT "Category_sortOrder_check" CHECK ("sortOrder" >= 0);
ALTER TABLE "Product" ADD CONSTRAINT "Product_basePrice_check" CHECK ("basePrice" > 0);
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_priceOverride_check" CHECK ("priceOverride" > 0);
ALTER TABLE "ProductImage" ADD CONSTRAINT "ProductImage_dimensions_check" CHECK ("width" > 0 AND "height" > 0 AND "version" > 0);
ALTER TABLE "ProductImage" ADD CONSTRAINT "ProductImage_sortOrder_check" CHECK ("sortOrder" >= 0);
ALTER TABLE "BusinessSettings" ADD CONSTRAINT "BusinessSettings_singleton_check" CHECK ("id" = 'store' AND "currency" = 'TZS');

INSERT INTO "Category" ("id", "slug", "name", "sortOrder", "updatedAt") VALUES
  ('d2123a37-1a0a-4a20-84a4-dc802adf1501', 'bags', 'Bags', 0, CURRENT_TIMESTAMP),
  ('d2123a37-1a0a-4a20-84a4-dc802adf1502', 'shorts', 'Shorts', 1, CURRENT_TIMESTAMP),
  ('d2123a37-1a0a-4a20-84a4-dc802adf1503', 'trousers', 'Trousers', 2, CURRENT_TIMESTAMP);
