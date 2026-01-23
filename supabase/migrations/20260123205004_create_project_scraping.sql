-- CreateTable
CREATE TABLE "public"."ProjectScraping" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "projectId" UUID NOT NULL,
    "groupId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "title" TEXT,
    "description" TEXT,
    "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "ProjectScraping_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ProjectScraping_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."projects" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndexes
CREATE INDEX "ProjectScraping_projectId_idx" ON "public"."ProjectScraping"("projectId");
CREATE INDEX "ProjectScraping_groupId_idx" ON "public"."ProjectScraping"("groupId");