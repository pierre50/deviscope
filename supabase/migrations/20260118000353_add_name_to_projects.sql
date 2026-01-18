-- Ajoute la colonne name (nullable par défaut pour ne pas casser les projets existants)
ALTER TABLE "public"."projects" ADD COLUMN "name" text;

-- Optionnel : Si tu veux donner un nom par défaut aux projets existants
UPDATE "public"."projects" SET "name" = 'Projet sans nom' WHERE "name" IS NULL;

-- Commentaire de colonne pour la doc
COMMENT ON COLUMN "public"."projects"."name" IS 'Le nom dynamique généré ou saisi par l''utilisateur';