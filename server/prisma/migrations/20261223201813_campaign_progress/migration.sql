-- AlterTable
ALTER TABLE "Match" ADD COLUMN     "stageId" INTEGER;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "campaignCleared" INTEGER NOT NULL DEFAULT 0;
