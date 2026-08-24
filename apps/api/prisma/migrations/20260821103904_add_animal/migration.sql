-- CreateTable
CREATE TABLE "Animal" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "tagNumber" TEXT NOT NULL,
    "name" TEXT,
    "type" TEXT NOT NULL,
    "breed" TEXT,
    "gender" TEXT NOT NULL,
    "dateOfBirth" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Animal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Animal_tenantId_idx" ON "Animal"("tenantId");

-- CreateIndex
CREATE INDEX "Animal_tenantId_status_idx" ON "Animal"("tenantId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Animal_tenantId_tagNumber_key" ON "Animal"("tenantId", "tagNumber");

-- AddForeignKey
ALTER TABLE "Animal" ADD CONSTRAINT "Animal_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
