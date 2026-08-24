-- CreateTable
CREATE TABLE "MilkCollection" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "collectionDate" TIMESTAMP(3) NOT NULL,
    "session" TEXT NOT NULL,
    "quantityLitres" DECIMAL(65,30) NOT NULL,
    "fat" DECIMAL(65,30),
    "snf" DECIMAL(65,30),
    "ratePerLitre" DECIMAL(65,30),
    "amount" DECIMAL(65,30),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MilkCollection_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MilkCollection_tenantId_idx" ON "MilkCollection"("tenantId");

-- CreateIndex
CREATE INDEX "MilkCollection_tenantId_collectionDate_idx" ON "MilkCollection"("tenantId", "collectionDate");

-- CreateIndex
CREATE INDEX "MilkCollection_tenantId_animalId_idx" ON "MilkCollection"("tenantId", "animalId");

-- CreateIndex
CREATE INDEX "MilkCollection_animalId_collectionDate_idx" ON "MilkCollection"("animalId", "collectionDate");

-- CreateIndex
CREATE UNIQUE INDEX "MilkCollection_tenantId_animalId_collectionDate_session_key" ON "MilkCollection"("tenantId", "animalId", "collectionDate", "session");

-- AddForeignKey
ALTER TABLE "MilkCollection" ADD CONSTRAINT "MilkCollection_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MilkCollection" ADD CONSTRAINT "MilkCollection_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;
