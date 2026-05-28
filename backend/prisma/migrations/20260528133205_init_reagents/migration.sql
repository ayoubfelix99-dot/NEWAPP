-- CreateTable
CREATE TABLE "Reagent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "supplier" TEXT,
    "catalogNumber" TEXT,
    "productUrl" TEXT,
    "price" REAL,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "minStockThreshold" INTEGER NOT NULL DEFAULT 0,
    "expirationDate" DATETIME,
    "storagePlacement" TEXT,
    "fileAttachments" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
