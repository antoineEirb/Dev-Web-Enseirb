/*
  Warnings:

  - You are about to drop the column `comment` on the `Favorite` table. All the data in the column will be lost.
  - You are about to drop the column `rating` on the `Favorite` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "View" ADD COLUMN "comment" TEXT;
ALTER TABLE "View" ADD COLUMN "rating" INTEGER;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Favorite" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "tmdbId" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Favorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Favorite" ("createdAt", "id", "tmdbId", "type", "userId") SELECT "createdAt", "id", "tmdbId", "type", "userId" FROM "Favorite";
DROP TABLE "Favorite";
ALTER TABLE "new_Favorite" RENAME TO "Favorite";
CREATE UNIQUE INDEX "Favorite_userId_tmdbId_type_key" ON "Favorite"("userId", "tmdbId", "type");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
