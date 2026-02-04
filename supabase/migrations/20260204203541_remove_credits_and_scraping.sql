-- 1. Supprimer les tables dépendantes
DROP TABLE IF EXISTS "public"."project_scrapings";
DROP TABLE IF EXISTS "public"."credit_transactions";

-- 2. Supprimer la colonne credits_balance de la table profiles
ALTER TABLE "public"."profiles" 
DROP COLUMN IF EXISTS "credits_balance";