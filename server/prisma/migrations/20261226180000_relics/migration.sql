-- AlterTable
ALTER TABLE "User" ADD COLUMN     "shards" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "relics" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "equippedRelics" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- Players who cleared stages before the shop existed get the same first-clear bounty: 40 + 10 * stage each.
UPDATE "User" SET "shards" = 40 * "campaignCleared" + 5 * "campaignCleared" * ("campaignCleared" + 1);
