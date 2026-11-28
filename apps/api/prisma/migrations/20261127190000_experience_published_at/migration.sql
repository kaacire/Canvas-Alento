-- AlterTable
ALTER TABLE "Experience" ADD COLUMN     "publishedAt" TIMESTAMP(3);

-- Cards que já estavam publicados passam a ter uma data de publicação
UPDATE "Experience" SET "publishedAt" = "updatedAt" WHERE "visibility" = 'PUBLISHED';

-- CreateIndex
CREATE INDEX "Experience_visibility_publishedAt_idx" ON "Experience"("visibility", "publishedAt");
