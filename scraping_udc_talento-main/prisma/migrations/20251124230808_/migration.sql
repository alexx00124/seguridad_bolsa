-- CreateTable
CREATE TABLE "ScrapedLink" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "url" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "query" TEXT NOT NULL,
    "processed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "retries" INTEGER NOT NULL DEFAULT 0,
    "lastTry" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "title" TEXT,
    "foundDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaScrap" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Profession" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Job" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "salary" TEXT NOT NULL,
    "vacancies" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "queryUsed" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "descripcionIA" TEXT,
    "procesadoIA" BOOLEAN NOT NULL DEFAULT false,
    "rawTitle" TEXT,
    "rawSalary" TEXT,
    "rawLocation" TEXT,
    "fechaScrap" DATETIME,
    "relevanceScore" INTEGER,
    "searchKeywords" TEXT
);

-- CreateIndex
CREATE UNIQUE INDEX "ScrapedLink_url_source_query_key" ON "ScrapedLink"("url", "source", "query");

-- CreateIndex
CREATE UNIQUE INDEX "Profession_name_key" ON "Profession"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Job_url_source_queryUsed_key" ON "Job"("url", "source", "queryUsed");
