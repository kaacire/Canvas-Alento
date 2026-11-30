CREATE TABLE "FlashcardProgress" (
    "id" UUID NOT NULL,
    "experienceId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "cardId" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "FlashcardProgress_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "FlashcardProgress_experienceId_userId_cardId_key"
ON "FlashcardProgress"("experienceId", "userId", "cardId");
CREATE INDEX "FlashcardProgress_userId_experienceId_idx"
ON "FlashcardProgress"("userId", "experienceId");

ALTER TABLE "FlashcardProgress"
ADD CONSTRAINT "FlashcardProgress_experienceId_fkey"
FOREIGN KEY ("experienceId") REFERENCES "Experience"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FlashcardProgress"
ADD CONSTRAINT "FlashcardProgress_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
