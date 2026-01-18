-- 1. Supprime la valeur par défaut au niveau du schéma (si elle existe)
ALTER TABLE "public"."projects" ALTER COLUMN "name" DROP DEFAULT;

-- 2. (Optionnel) Nettoie les données existantes si tu veux qu'ils redeviennent vides
-- UPDATE "public"."projects" SET "name" = NULL WHERE "name" = 'Projet sans nom';

-- 3. S'assurer que la colonne accepte bien le NULL (au cas où tu aurais mis NOT NULL)
ALTER TABLE "public"."projects" ALTER COLUMN "name" DROP NOT NULL;