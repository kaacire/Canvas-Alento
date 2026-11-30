-- AlterTable
ALTER TABLE "Experience" ADD COLUMN     "lastOpenedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "Experience_ownerId_lastOpenedAt_idx" ON "Experience"("ownerId", "lastOpenedAt");
