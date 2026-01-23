-- 1. On dézingue l'ancienne table si elle existe (et ses index/contraintes partent avec)
DROP TABLE IF EXISTS "public"."ProjectScraping" CASCADE;

-- 2. On crée la nouvelle table toute propre en snake_case
CREATE TABLE "public"."project_scrapings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "project_id" UUID NOT NULL,
    "group_id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "title" TEXT,
    "description" TEXT,
    "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "project_scrapings_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "project_scrapings_project_id_fkey" 
        FOREIGN KEY ("project_id") 
        REFERENCES "public"."projects" ("id") 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);

-- 3. Indexations pour que ça pulse
CREATE INDEX "idx_project_scrapings_project_id" ON "public"."project_scrapings"("project_id");
CREATE INDEX "idx_project_scrapings_group_id" ON "public"."project_scrapings"("group_id");