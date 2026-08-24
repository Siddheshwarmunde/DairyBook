-- CreateTable
CREATE TABLE "UserPlatformRole" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserPlatformRole_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UserPlatformRole_userId_idx" ON "UserPlatformRole"("userId");

-- CreateIndex
CREATE INDEX "UserPlatformRole_roleId_idx" ON "UserPlatformRole"("roleId");

-- CreateIndex
CREATE UNIQUE INDEX "UserPlatformRole_userId_roleId_key" ON "UserPlatformRole"("userId", "roleId");

-- AddForeignKey
ALTER TABLE "UserPlatformRole" ADD CONSTRAINT "UserPlatformRole_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserPlatformRole" ADD CONSTRAINT "UserPlatformRole_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE CASCADE ON UPDATE CASCADE;
