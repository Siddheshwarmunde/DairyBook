-- CreateEnum
CREATE TYPE "MilkSalePaymentStatus" AS ENUM ('UNPAID', 'PARTIAL', 'PAID');

-- CreateTable
CREATE TABLE "MilkSale" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "saleDate" TIMESTAMP(3) NOT NULL,
    "quantityLitres" DECIMAL(65,30) NOT NULL,
    "ratePerLitre" DECIMAL(65,30) NOT NULL,
    "amount" DECIMAL(65,30) NOT NULL,
    "paymentStatus" "MilkSalePaymentStatus" NOT NULL DEFAULT 'UNPAID',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MilkSale_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MilkSale_tenantId_idx" ON "MilkSale"("tenantId");

-- CreateIndex
CREATE INDEX "MilkSale_tenantId_saleDate_idx" ON "MilkSale"("tenantId", "saleDate");

-- CreateIndex
CREATE INDEX "MilkSale_tenantId_customerId_idx" ON "MilkSale"("tenantId", "customerId");

-- CreateIndex
CREATE INDEX "MilkSale_customerId_saleDate_idx" ON "MilkSale"("customerId", "saleDate");

-- AddForeignKey
ALTER TABLE "MilkSale" ADD CONSTRAINT "MilkSale_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MilkSale" ADD CONSTRAINT "MilkSale_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
